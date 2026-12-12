package com.isa.kanban.service;

import com.isa.kanban.domain.BoardColumn;
import com.isa.kanban.domain.Task;
import com.isa.kanban.repository.BoardColumnRepository;
import com.isa.kanban.repository.BoardRepository;
import com.isa.kanban.repository.TaskRepository;
import com.isa.kanban.security.SecurityUtils;
import com.isa.kanban.service.dto.TaskDTO;
import com.isa.kanban.service.mapper.TaskMapper;
import com.isa.kanban.web.rest.errors.BadRequestAlertException;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Movimiento de tareas entre columnas: límite WIP (RN-2), reordenamiento (RN-3) y log de negocio (RN-5). */
@Service
@Transactional
public class TaskMoveService {

    private static final Logger LOG = LoggerFactory.getLogger(TaskMoveService.class);

    private final TaskRepository taskRepository;
    private final BoardColumnRepository boardColumnRepository;
    private final BoardRepository boardRepository;
    private final TaskMapper taskMapper;

    public TaskMoveService(
        TaskRepository taskRepository,
        BoardColumnRepository boardColumnRepository,
        BoardRepository boardRepository,
        TaskMapper taskMapper
    ) {
        this.taskRepository = taskRepository;
        this.boardColumnRepository = boardColumnRepository;
        this.boardRepository = boardRepository;
        this.taskMapper = taskMapper;
    }

    /**
     * Mueve una tarea a una columna del mismo tablero.
     *
     * @param taskId tarea a mover.
     * @param columnId columna de destino.
     * @param position posición en el destino; si supera el final, la tarea queda última.
     * @return la tarea movida.
     * @throws BadRequestAlertException si la tarea o la columna no existen, son de tableros distintos o el destino está lleno.
     */
    public TaskDTO move(Long taskId, Long columnId, int position) {
        BoardColumn target = boardColumnRepository
            .findById(columnId)
            .orElseThrow(() -> error("La columna no existe", "boardColumn", "idnotfound"));

        // Bloquea el tablero: dos movimientos simultáneos no pueden superar el límite WIP ni duplicar posiciones
        boardRepository.lockById(target.getBoard().getId());

        Task task = taskRepository.findById(taskId).orElseThrow(() -> error("La tarea no existe", "task", "idnotfound"));
        BoardColumn source = task.getColumn();
        if (!Objects.equals(source.getBoard().getId(), target.getBoard().getId())) {
            throw error("La columna de destino pertenece a otro tablero", "task", "otherboard");
        }

        boolean sameColumn = Objects.equals(source.getId(), target.getId());
        List<Task> sourceTasks = tasksOf(source);
        sourceTasks.removeIf(other -> Objects.equals(other.getId(), taskId));
        List<Task> targetTasks = sameColumn ? sourceTasks : tasksOf(target);

        Integer wipLimit = target.getWipLimit();
        if (!sameColumn && wipLimit != null && targetTasks.size() >= wipLimit) {
            throw error("La columna " + target.getName() + " alcanzó su límite WIP (" + wipLimit + ")", "task", "wiplimit");
        }

        targetTasks.add(Math.min(position, targetTasks.size()), task);
        task.setColumn(target);
        renumber(targetTasks);
        taskRepository.saveAll(targetTasks);
        if (!sameColumn) {
            renumber(sourceTasks);
            taskRepository.saveAll(sourceTasks);
        }

        LOG.info(
            "TASK_MOVED task={} from={} to={} user={}",
            taskId,
            source.getId(),
            target.getId(),
            SecurityUtils.getCurrentUserLogin().orElse("anonymous")
        );
        return taskMapper.toDto(task);
    }

    private List<Task> tasksOf(BoardColumn column) {
        return new ArrayList<>(taskRepository.findByColumnIdOrderByPositionAscIdAsc(column.getId()));
    }

    private static void renumber(List<Task> tasks) {
        for (int i = 0; i < tasks.size(); i++) {
            tasks.get(i).setPosition(i);
        }
    }

    private static BadRequestAlertException error(String message, String entity, String key) {
        BadRequestAlertException exception = new BadRequestAlertException(message, entity, key);
        // El ExceptionTranslator reemplaza el título por "Bad Request": el mensaje viaja en "detail"
        exception.getProblemDetailWithCause().setDetail(message);
        return exception;
    }
}
