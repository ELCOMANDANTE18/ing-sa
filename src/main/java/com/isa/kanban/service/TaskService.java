package com.isa.kanban.service;

import com.isa.kanban.domain.BoardColumn;
import com.isa.kanban.domain.Task;
import com.isa.kanban.repository.BoardColumnRepository;
import com.isa.kanban.repository.BoardRepository;
import com.isa.kanban.repository.TaskRepository;
import com.isa.kanban.repository.UserRepository;
import com.isa.kanban.service.dto.BoardColumnDTO;
import com.isa.kanban.service.dto.TaskDTO;
import com.isa.kanban.service.dto.UserDTO;
import com.isa.kanban.service.mapper.TaskMapper;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Service Implementation for managing {@link com.isa.kanban.domain.Task}.
 */
@Service
@Transactional
public class TaskService {

    private static final Logger LOG = LoggerFactory.getLogger(TaskService.class);

    private final TaskRepository taskRepository;

    private final TaskMapper taskMapper;

    private final BoardColumnRepository boardColumnRepository;

    private final BoardRepository boardRepository;

    private final UserRepository userRepository;

    public TaskService(
        TaskRepository taskRepository,
        TaskMapper taskMapper,
        BoardColumnRepository boardColumnRepository,
        BoardRepository boardRepository,
        UserRepository userRepository
    ) {
        this.taskRepository = taskRepository;
        this.taskMapper = taskMapper;
        this.boardColumnRepository = boardColumnRepository;
        this.boardRepository = boardRepository;
        this.userRepository = userRepository;
    }

    /**
     * Save a task.
     *
     * @param taskDTO the entity to save.
     * @return the persisted entity.
     */
    public TaskDTO save(TaskDTO taskDTO) {
        LOG.debug("Request to save Task : {}", taskDTO);
        enteringColumn(taskDTO.getColumn(), null);
        Task task = taskMapper.toEntity(taskDTO);
        task = taskRepository.save(task);
        return taskMapper.toDto(task);
    }

    /**
     * Update a task.
     *
     * @param taskDTO the entity to save.
     * @return the persisted entity.
     */
    public TaskDTO update(TaskDTO taskDTO) {
        LOG.debug("Request to update Task : {}", taskDTO);
        Long currentColumnId = taskRepository.findById(taskDTO.getId()).map(task -> task.getColumn().getId()).orElse(null);
        enteringColumn(taskDTO.getColumn(), currentColumnId);
        Task task = taskMapper.toEntity(taskDTO);
        task = taskRepository.save(task);
        return taskMapper.toDto(task);
    }

    /**
     * Partially update a task.
     *
     * @param taskDTO the entity to update partially.
     * @return the persisted entity.
     */
    public Optional<TaskDTO> partialUpdate(TaskDTO taskDTO) {
        LOG.debug("Request to partially update Task : {}", taskDTO);

        return taskRepository
            .findById(taskDTO.getId())
            .map(existingTask -> {
                enteringColumn(taskDTO.getColumn(), existingTask.getColumn().getId()).ifPresent(existingTask::setColumn);
                // Las relaciones se asignan acá: el mapper generado le cambiaría el id a la fila anterior
                taskDTO.setColumn(null);
                Optional.ofNullable(taskDTO.getAssignee())
                    .map(UserDTO::getId)
                    .map(userRepository::getReferenceById)
                    .ifPresent(existingTask::setAssignee);
                taskDTO.setAssignee(null);
                taskMapper.partialUpdate(existingTask, taskDTO);

                return existingTask;
            })
            .map(taskRepository::save)
            .map(taskMapper::toDto);
    }

    /**
     * RN-2 también se aplica al crear o editar, no solo al mover.
     *
     * @param requested columna pedida para la tarea.
     * @param currentColumnId columna actual, o {@code null} si la tarea es nueva.
     * @return la columna de destino, si la tarea entra en una distinta de la actual.
     */
    private Optional<BoardColumn> enteringColumn(BoardColumnDTO requested, Long currentColumnId) {
        if (requested == null || requested.getId() == null || requested.getId().equals(currentColumnId)) {
            return Optional.empty();
        }
        Optional<BoardColumn> destination = boardColumnRepository.findById(requested.getId());
        destination.ifPresent(column -> {
            boardRepository.lockById(column.getBoard().getId());
            WipLimit.check(column, taskRepository.countByColumnId(column.getId()));
        });
        return destination;
    }

    /**
     * Get all the tasks with eager load of many-to-many relationships.
     *
     * @return the list of entities.
     */
    public Page<TaskDTO> findAllWithEagerRelationships(Pageable pageable) {
        return taskRepository.findAllWithEagerRelationships(pageable).map(taskMapper::toDto);
    }

    /**
     * Get one task by id.
     *
     * @param id the id of the entity.
     * @return the entity.
     */
    @Transactional(readOnly = true)
    public Optional<TaskDTO> findOne(Long id) {
        LOG.debug("Request to get Task : {}", id);
        return taskRepository.findOneWithEagerRelationships(id).map(taskMapper::toDto);
    }

    /**
     * Delete the task by id.
     *
     * @param id the id of the entity.
     */
    public void delete(Long id) {
        LOG.debug("Request to delete Task : {}", id);
        taskRepository.deleteById(id);
    }
}
