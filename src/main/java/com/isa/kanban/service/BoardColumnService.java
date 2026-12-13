package com.isa.kanban.service;

import com.isa.kanban.domain.BoardColumn;
import com.isa.kanban.repository.BoardColumnRepository;
import com.isa.kanban.repository.BoardRepository;
import com.isa.kanban.service.dto.BoardColumnDTO;
import com.isa.kanban.service.dto.BoardDTO;
import com.isa.kanban.service.mapper.BoardColumnMapper;
import java.util.LinkedList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Service Implementation for managing {@link com.isa.kanban.domain.BoardColumn}.
 */
@Service
@Transactional
public class BoardColumnService {

    private static final Logger LOG = LoggerFactory.getLogger(BoardColumnService.class);

    private final BoardColumnRepository boardColumnRepository;

    private final BoardColumnMapper boardColumnMapper;

    private final BoardRepository boardRepository;

    public BoardColumnService(
        BoardColumnRepository boardColumnRepository,
        BoardColumnMapper boardColumnMapper,
        BoardRepository boardRepository
    ) {
        this.boardColumnRepository = boardColumnRepository;
        this.boardColumnMapper = boardColumnMapper;
        this.boardRepository = boardRepository;
    }

    /**
     * Save a boardColumn.
     *
     * @param boardColumnDTO the entity to save.
     * @return the persisted entity.
     */
    public BoardColumnDTO save(BoardColumnDTO boardColumnDTO) {
        LOG.debug("Request to save BoardColumn : {}", boardColumnDTO);
        BoardColumn boardColumn = boardColumnMapper.toEntity(boardColumnDTO);
        boardColumn = boardColumnRepository.save(boardColumn);
        return boardColumnMapper.toDto(boardColumn);
    }

    /**
     * Update a boardColumn.
     *
     * @param boardColumnDTO the entity to save.
     * @return the persisted entity.
     */
    public BoardColumnDTO update(BoardColumnDTO boardColumnDTO) {
        LOG.debug("Request to update BoardColumn : {}", boardColumnDTO);
        BoardColumn boardColumn = boardColumnMapper.toEntity(boardColumnDTO);
        boardColumn = boardColumnRepository.save(boardColumn);
        return boardColumnMapper.toDto(boardColumn);
    }

    /**
     * Partially update a boardColumn.
     *
     * @param boardColumnDTO the entity to update partially.
     * @return the persisted entity.
     */
    public Optional<BoardColumnDTO> partialUpdate(BoardColumnDTO boardColumnDTO) {
        LOG.debug("Request to partially update BoardColumn : {}", boardColumnDTO);

        return boardColumnRepository
            .findById(boardColumnDTO.getId())
            .map(existingBoardColumn -> {
                // Las relaciones se asignan acá: el mapper generado le cambiaría el id a la fila anterior
                Optional.ofNullable(boardColumnDTO.getBoard())
                    .map(BoardDTO::getId)
                    .map(boardRepository::getReferenceById)
                    .ifPresent(existingBoardColumn::setBoard);
                boardColumnDTO.setBoard(null);
                boardColumnMapper.partialUpdate(existingBoardColumn, boardColumnDTO);

                return existingBoardColumn;
            })
            .map(boardColumnRepository::save)
            .map(boardColumnMapper::toDto);
    }

    /**
     * Get all the boardColumns.
     *
     * @return the list of entities.
     */
    @Transactional(readOnly = true)
    public List<BoardColumnDTO> findAll() {
        LOG.debug("Request to get all BoardColumns");
        return boardColumnRepository.findAll().stream().map(boardColumnMapper::toDto).collect(Collectors.toCollection(LinkedList::new));
    }

    /**
     * Get all the boardColumns with eager load of many-to-many relationships.
     *
     * @return the list of entities.
     */
    public Page<BoardColumnDTO> findAllWithEagerRelationships(Pageable pageable) {
        return boardColumnRepository.findAllWithEagerRelationships(pageable).map(boardColumnMapper::toDto);
    }

    /**
     * Get one boardColumn by id.
     *
     * @param id the id of the entity.
     * @return the entity.
     */
    @Transactional(readOnly = true)
    public Optional<BoardColumnDTO> findOne(Long id) {
        LOG.debug("Request to get BoardColumn : {}", id);
        return boardColumnRepository.findOneWithEagerRelationships(id).map(boardColumnMapper::toDto);
    }

    /**
     * Delete the boardColumn by id.
     *
     * @param id the id of the entity.
     */
    public void delete(Long id) {
        LOG.debug("Request to delete BoardColumn : {}", id);
        boardColumnRepository.deleteById(id);
    }
}
