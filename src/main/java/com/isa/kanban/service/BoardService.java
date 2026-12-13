package com.isa.kanban.service;

import com.isa.kanban.domain.Board;
import com.isa.kanban.repository.BoardRepository;
import com.isa.kanban.repository.UserRepository;
import com.isa.kanban.service.dto.BoardDTO;
import com.isa.kanban.service.dto.UserDTO;
import com.isa.kanban.service.mapper.BoardMapper;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Service Implementation for managing {@link com.isa.kanban.domain.Board}.
 */
@Service
@Transactional
public class BoardService {

    private static final Logger LOG = LoggerFactory.getLogger(BoardService.class);

    private final BoardRepository boardRepository;

    private final BoardMapper boardMapper;

    private final UserRepository userRepository;

    public BoardService(BoardRepository boardRepository, BoardMapper boardMapper, UserRepository userRepository) {
        this.boardRepository = boardRepository;
        this.boardMapper = boardMapper;
        this.userRepository = userRepository;
    }

    /**
     * Save a board.
     *
     * @param boardDTO the entity to save.
     * @return the persisted entity.
     */
    public BoardDTO save(BoardDTO boardDTO) {
        LOG.debug("Request to save Board : {}", boardDTO);
        Board board = boardMapper.toEntity(boardDTO);
        board = boardRepository.save(board);
        return boardMapper.toDto(board);
    }

    /**
     * Update a board.
     *
     * @param boardDTO the entity to save.
     * @return the persisted entity.
     */
    public BoardDTO update(BoardDTO boardDTO) {
        LOG.debug("Request to update Board : {}", boardDTO);
        Board board = boardMapper.toEntity(boardDTO);
        board = boardRepository.save(board);
        return boardMapper.toDto(board);
    }

    /**
     * Partially update a board.
     *
     * @param boardDTO the entity to update partially.
     * @return the persisted entity.
     */
    public Optional<BoardDTO> partialUpdate(BoardDTO boardDTO) {
        LOG.debug("Request to partially update Board : {}", boardDTO);

        return boardRepository
            .findById(boardDTO.getId())
            .map(existingBoard -> {
                // Las relaciones se asignan acá: el mapper generado le cambiaría el id a la fila anterior
                Optional.ofNullable(boardDTO.getOwner())
                    .map(UserDTO::getId)
                    .map(userRepository::getReferenceById)
                    .ifPresent(existingBoard::setOwner);
                boardDTO.setOwner(null);
                boardMapper.partialUpdate(existingBoard, boardDTO);

                return existingBoard;
            })
            .map(boardRepository::save)
            .map(boardMapper::toDto);
    }

    /**
     * Get all the boards.
     *
     * @param pageable the pagination information.
     * @return the list of entities.
     */
    @Transactional(readOnly = true)
    public Page<BoardDTO> findAll(Pageable pageable) {
        LOG.debug("Request to get all Boards");
        return boardRepository.findAll(pageable).map(boardMapper::toDto);
    }

    /**
     * Get all the boards with eager load of many-to-many relationships.
     *
     * @return the list of entities.
     */
    public Page<BoardDTO> findAllWithEagerRelationships(Pageable pageable) {
        return boardRepository.findAllWithEagerRelationships(pageable).map(boardMapper::toDto);
    }

    /**
     * Get one board by id.
     *
     * @param id the id of the entity.
     * @return the entity.
     */
    @Transactional(readOnly = true)
    public Optional<BoardDTO> findOne(Long id) {
        LOG.debug("Request to get Board : {}", id);
        return boardRepository.findOneWithEagerRelationships(id).map(boardMapper::toDto);
    }

    /**
     * Delete the board by id.
     *
     * @param id the id of the entity.
     */
    public void delete(Long id) {
        LOG.debug("Request to delete Board : {}", id);
        boardRepository.deleteById(id);
    }
}
