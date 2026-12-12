package com.isa.kanban.web.rest;

import static com.isa.kanban.domain.BoardColumnAsserts.*;
import static com.isa.kanban.web.rest.TestUtil.createUpdateProxyForBean;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.isa.kanban.IntegrationTest;
import com.isa.kanban.domain.Board;
import com.isa.kanban.domain.BoardColumn;
import com.isa.kanban.repository.BoardColumnRepository;
import com.isa.kanban.service.BoardColumnService;
import com.isa.kanban.service.dto.BoardColumnDTO;
import com.isa.kanban.service.mapper.BoardColumnMapper;
import jakarta.persistence.EntityManager;
import java.util.ArrayList;
import java.util.Random;
import java.util.concurrent.atomic.AtomicLong;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

/**
 * Integration tests for the {@link BoardColumnResource} REST controller.
 */
@IntegrationTest
@ExtendWith(MockitoExtension.class)
@AutoConfigureMockMvc
@WithMockUser
class BoardColumnResourceIT {

    private static final String DEFAULT_NAME = "AAAAAAAAAA";
    private static final String UPDATED_NAME = "BBBBBBBBBB";

    private static final Integer DEFAULT_POSITION = 0;
    private static final Integer UPDATED_POSITION = 1;

    private static final Integer DEFAULT_WIP_LIMIT = 1;
    private static final Integer UPDATED_WIP_LIMIT = 2;

    private static final String ENTITY_API_URL = "/api/board-columns";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";

    private static Random random = new Random();
    private static AtomicLong longCount = new AtomicLong(random.nextInt() + (2 * Integer.MAX_VALUE));

    @Autowired
    private ObjectMapper om;

    @Autowired
    private BoardColumnRepository boardColumnRepository;

    @Mock
    private BoardColumnRepository boardColumnRepositoryMock;

    @Autowired
    private BoardColumnMapper boardColumnMapper;

    @Mock
    private BoardColumnService boardColumnServiceMock;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restBoardColumnMockMvc;

    private BoardColumn boardColumn;

    private BoardColumn insertedBoardColumn;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static BoardColumn createEntity(EntityManager em) {
        BoardColumn boardColumn = new BoardColumn().name(DEFAULT_NAME).position(DEFAULT_POSITION).wipLimit(DEFAULT_WIP_LIMIT);
        // Add required entity
        Board board;
        if (TestUtil.findAll(em, Board.class).isEmpty()) {
            board = BoardResourceIT.createEntity();
            em.persist(board);
            em.flush();
        } else {
            board = TestUtil.findAll(em, Board.class).get(0);
        }
        boardColumn.setBoard(board);
        return boardColumn;
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static BoardColumn createUpdatedEntity(EntityManager em) {
        BoardColumn updatedBoardColumn = new BoardColumn().name(UPDATED_NAME).position(UPDATED_POSITION).wipLimit(UPDATED_WIP_LIMIT);
        // Add required entity
        Board board;
        if (TestUtil.findAll(em, Board.class).isEmpty()) {
            board = BoardResourceIT.createUpdatedEntity();
            em.persist(board);
            em.flush();
        } else {
            board = TestUtil.findAll(em, Board.class).get(0);
        }
        updatedBoardColumn.setBoard(board);
        return updatedBoardColumn;
    }

    @BeforeEach
    void initTest() {
        boardColumn = createEntity(em);
    }

    @AfterEach
    void cleanup() {
        if (insertedBoardColumn != null) {
            boardColumnRepository.delete(insertedBoardColumn);
            insertedBoardColumn = null;
        }
    }

    @Test
    @Transactional
    void createBoardColumn() throws Exception {
        long databaseSizeBeforeCreate = getRepositoryCount();
        // Create the BoardColumn
        BoardColumnDTO boardColumnDTO = boardColumnMapper.toDto(boardColumn);
        var returnedBoardColumnDTO = om.readValue(
            restBoardColumnMockMvc
                .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(boardColumnDTO)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString(),
            BoardColumnDTO.class
        );

        // Validate the BoardColumn in the database
        assertIncrementedRepositoryCount(databaseSizeBeforeCreate);
        var returnedBoardColumn = boardColumnMapper.toEntity(returnedBoardColumnDTO);
        assertBoardColumnUpdatableFieldsEquals(returnedBoardColumn, getPersistedBoardColumn(returnedBoardColumn));

        insertedBoardColumn = returnedBoardColumn;
    }

    @Test
    @Transactional
    void createBoardColumnWithExistingId() throws Exception {
        // Create the BoardColumn with an existing ID
        boardColumn.setId(1L);
        BoardColumnDTO boardColumnDTO = boardColumnMapper.toDto(boardColumn);

        long databaseSizeBeforeCreate = getRepositoryCount();

        // An entity with an existing ID cannot be created, so this API call must fail
        restBoardColumnMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(boardColumnDTO)))
            .andExpect(status().isBadRequest());

        // Validate the BoardColumn in the database
        assertSameRepositoryCount(databaseSizeBeforeCreate);
    }

    @Test
    @Transactional
    void checkNameIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        boardColumn.setName(null);

        // Create the BoardColumn, which fails.
        BoardColumnDTO boardColumnDTO = boardColumnMapper.toDto(boardColumn);

        restBoardColumnMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(boardColumnDTO)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void checkPositionIsRequired() throws Exception {
        long databaseSizeBeforeTest = getRepositoryCount();
        // set the field null
        boardColumn.setPosition(null);

        // Create the BoardColumn, which fails.
        BoardColumnDTO boardColumnDTO = boardColumnMapper.toDto(boardColumn);

        restBoardColumnMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(boardColumnDTO)))
            .andExpect(status().isBadRequest());

        assertSameRepositoryCount(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void getAllBoardColumns() throws Exception {
        // Initialize the database
        insertedBoardColumn = boardColumnRepository.saveAndFlush(boardColumn);

        // Get all the boardColumnList
        restBoardColumnMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(boardColumn.getId().intValue())))
            .andExpect(jsonPath("$.[*].name").value(hasItem(DEFAULT_NAME)))
            .andExpect(jsonPath("$.[*].position").value(hasItem(DEFAULT_POSITION)))
            .andExpect(jsonPath("$.[*].wipLimit").value(hasItem(DEFAULT_WIP_LIMIT)));
    }

    @SuppressWarnings({ "unchecked" })
    void getAllBoardColumnsWithEagerRelationshipsIsEnabled() throws Exception {
        when(boardColumnServiceMock.findAllWithEagerRelationships(any())).thenReturn(new PageImpl(new ArrayList<>()));

        restBoardColumnMockMvc.perform(get(ENTITY_API_URL + "?eagerload=true")).andExpect(status().isOk());

        verify(boardColumnServiceMock, times(1)).findAllWithEagerRelationships(any());
    }

    @SuppressWarnings({ "unchecked" })
    void getAllBoardColumnsWithEagerRelationshipsIsNotEnabled() throws Exception {
        when(boardColumnServiceMock.findAllWithEagerRelationships(any())).thenReturn(new PageImpl(new ArrayList<>()));

        restBoardColumnMockMvc.perform(get(ENTITY_API_URL + "?eagerload=false")).andExpect(status().isOk());
        verify(boardColumnRepositoryMock, times(1)).findAll(any(Pageable.class));
    }

    @Test
    @Transactional
    void getBoardColumn() throws Exception {
        // Initialize the database
        insertedBoardColumn = boardColumnRepository.saveAndFlush(boardColumn);

        // Get the boardColumn
        restBoardColumnMockMvc
            .perform(get(ENTITY_API_URL_ID, boardColumn.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(boardColumn.getId().intValue()))
            .andExpect(jsonPath("$.name").value(DEFAULT_NAME))
            .andExpect(jsonPath("$.position").value(DEFAULT_POSITION))
            .andExpect(jsonPath("$.wipLimit").value(DEFAULT_WIP_LIMIT));
    }

    @Test
    @Transactional
    void getNonExistingBoardColumn() throws Exception {
        // Get the boardColumn
        restBoardColumnMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingBoardColumn() throws Exception {
        // Initialize the database
        insertedBoardColumn = boardColumnRepository.saveAndFlush(boardColumn);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the boardColumn
        BoardColumn updatedBoardColumn = boardColumnRepository.findById(boardColumn.getId()).orElseThrow();
        // Disconnect from session so that the updates on updatedBoardColumn are not directly saved in db
        em.detach(updatedBoardColumn);
        updatedBoardColumn.name(UPDATED_NAME).position(UPDATED_POSITION).wipLimit(UPDATED_WIP_LIMIT);
        BoardColumnDTO boardColumnDTO = boardColumnMapper.toDto(updatedBoardColumn);

        restBoardColumnMockMvc
            .perform(
                put(ENTITY_API_URL_ID, boardColumnDTO.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(boardColumnDTO))
            )
            .andExpect(status().isOk());

        // Validate the BoardColumn in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertPersistedBoardColumnToMatchAllProperties(updatedBoardColumn);
    }

    @Test
    @Transactional
    void putNonExistingBoardColumn() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        boardColumn.setId(longCount.incrementAndGet());

        // Create the BoardColumn
        BoardColumnDTO boardColumnDTO = boardColumnMapper.toDto(boardColumn);

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restBoardColumnMockMvc
            .perform(
                put(ENTITY_API_URL_ID, boardColumnDTO.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(boardColumnDTO))
            )
            .andExpect(status().isBadRequest());

        // Validate the BoardColumn in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithIdMismatchBoardColumn() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        boardColumn.setId(longCount.incrementAndGet());

        // Create the BoardColumn
        BoardColumnDTO boardColumnDTO = boardColumnMapper.toDto(boardColumn);

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restBoardColumnMockMvc
            .perform(
                put(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(boardColumnDTO))
            )
            .andExpect(status().isBadRequest());

        // Validate the BoardColumn in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamBoardColumn() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        boardColumn.setId(longCount.incrementAndGet());

        // Create the BoardColumn
        BoardColumnDTO boardColumnDTO = boardColumnMapper.toDto(boardColumn);

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restBoardColumnMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(boardColumnDTO)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the BoardColumn in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void partialUpdateBoardColumnWithPatch() throws Exception {
        // Initialize the database
        insertedBoardColumn = boardColumnRepository.saveAndFlush(boardColumn);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the boardColumn using partial update
        BoardColumn partialUpdatedBoardColumn = new BoardColumn();
        partialUpdatedBoardColumn.setId(boardColumn.getId());

        partialUpdatedBoardColumn.name(UPDATED_NAME).wipLimit(UPDATED_WIP_LIMIT);

        restBoardColumnMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedBoardColumn.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedBoardColumn))
            )
            .andExpect(status().isOk());

        // Validate the BoardColumn in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertBoardColumnUpdatableFieldsEquals(
            createUpdateProxyForBean(partialUpdatedBoardColumn, boardColumn),
            getPersistedBoardColumn(boardColumn)
        );
    }

    @Test
    @Transactional
    void fullUpdateBoardColumnWithPatch() throws Exception {
        // Initialize the database
        insertedBoardColumn = boardColumnRepository.saveAndFlush(boardColumn);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the boardColumn using partial update
        BoardColumn partialUpdatedBoardColumn = new BoardColumn();
        partialUpdatedBoardColumn.setId(boardColumn.getId());

        partialUpdatedBoardColumn.name(UPDATED_NAME).position(UPDATED_POSITION).wipLimit(UPDATED_WIP_LIMIT);

        restBoardColumnMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedBoardColumn.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedBoardColumn))
            )
            .andExpect(status().isOk());

        // Validate the BoardColumn in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertBoardColumnUpdatableFieldsEquals(partialUpdatedBoardColumn, getPersistedBoardColumn(partialUpdatedBoardColumn));
    }

    @Test
    @Transactional
    void patchNonExistingBoardColumn() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        boardColumn.setId(longCount.incrementAndGet());

        // Create the BoardColumn
        BoardColumnDTO boardColumnDTO = boardColumnMapper.toDto(boardColumn);

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restBoardColumnMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, boardColumnDTO.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(boardColumnDTO))
            )
            .andExpect(status().isBadRequest());

        // Validate the BoardColumn in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithIdMismatchBoardColumn() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        boardColumn.setId(longCount.incrementAndGet());

        // Create the BoardColumn
        BoardColumnDTO boardColumnDTO = boardColumnMapper.toDto(boardColumn);

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restBoardColumnMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(boardColumnDTO))
            )
            .andExpect(status().isBadRequest());

        // Validate the BoardColumn in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamBoardColumn() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        boardColumn.setId(longCount.incrementAndGet());

        // Create the BoardColumn
        BoardColumnDTO boardColumnDTO = boardColumnMapper.toDto(boardColumn);

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restBoardColumnMockMvc
            .perform(patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(om.writeValueAsBytes(boardColumnDTO)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the BoardColumn in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void deleteBoardColumn() throws Exception {
        // Initialize the database
        insertedBoardColumn = boardColumnRepository.saveAndFlush(boardColumn);

        long databaseSizeBeforeDelete = getRepositoryCount();

        // Delete the boardColumn
        restBoardColumnMockMvc
            .perform(delete(ENTITY_API_URL_ID, boardColumn.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        assertDecrementedRepositoryCount(databaseSizeBeforeDelete);
    }

    protected long getRepositoryCount() {
        return boardColumnRepository.count();
    }

    protected void assertIncrementedRepositoryCount(long countBefore) {
        assertThat(countBefore + 1).isEqualTo(getRepositoryCount());
    }

    protected void assertDecrementedRepositoryCount(long countBefore) {
        assertThat(countBefore - 1).isEqualTo(getRepositoryCount());
    }

    protected void assertSameRepositoryCount(long countBefore) {
        assertThat(countBefore).isEqualTo(getRepositoryCount());
    }

    protected BoardColumn getPersistedBoardColumn(BoardColumn boardColumn) {
        return boardColumnRepository.findById(boardColumn.getId()).orElseThrow();
    }

    protected void assertPersistedBoardColumnToMatchAllProperties(BoardColumn expectedBoardColumn) {
        assertBoardColumnAllPropertiesEquals(expectedBoardColumn, getPersistedBoardColumn(expectedBoardColumn));
    }

    protected void assertPersistedBoardColumnToMatchUpdatableProperties(BoardColumn expectedBoardColumn) {
        assertBoardColumnAllUpdatablePropertiesEquals(expectedBoardColumn, getPersistedBoardColumn(expectedBoardColumn));
    }
}
