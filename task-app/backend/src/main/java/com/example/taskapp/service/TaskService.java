package com.example.taskapp.service;

import com.example.taskapp.entity.Task;
import com.example.taskapp.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.taskapp.dto.BatchUpdateItem;
import com.example.taskapp.dto.TaskUpdateRequest;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public List<Task> findAllByUser(Long userId) {
        return taskRepository.findByUserIdAndArchived(userId, false);
    }

    public List<Task> findArchivedByUser(Long userId) {
        return taskRepository.findByUserIdAndArchived(userId, true);
    }

    public Optional<Task> archive(Long id, Long userId) {
        return taskRepository.findByIdAndUserId(id, userId).map(task -> {
            task.setArchived(true);
            return taskRepository.save(task);
        });
    }

    public Optional<Task> restore(Long id, Long userId) {
        return taskRepository.findByIdAndUserId(id, userId).map(task -> {
            task.setArchived(false);
            return taskRepository.save(task);
        });
    }

    public Optional<Task> findByIdAndUser(Long id, Long userId) {
        return taskRepository.findByIdAndUserId(id, userId);
    }

    public Task save(Task task) {
        return taskRepository.save(task);
    }

    public Optional<Task> update(Long id, Long userId, TaskUpdateRequest request) {
        return taskRepository.findByIdAndUserId(id, userId).map(existing -> {
            if (request.getTitle() != null) {
                existing.setTitle(request.getTitle());
            }
            if (request.getDescription() != null) {
                existing.setDescription(request.getDescription());
            }
            if (request.getPriority() != null) {
                existing.setPriority(request.getPriority());
            }
            if (request.getSortOrder() != null) {
                existing.setSortOrder(request.getSortOrder());
            }
            if (request.getDeadline() != null) {
                existing.setDeadline(LocalDate.parse(request.getDeadline()));
            }
            if (request.getColumnName() != null) {
                String oldColumn = existing.getColumnName();
                String newColumn = request.getColumnName();
                existing.setColumnName(newColumn);

                if ("done".equals(newColumn) && !"done".equals(oldColumn)) {
                    existing.setCompletedAt(LocalDateTime.now());
                } else if (!"done".equals(newColumn) && "done".equals(oldColumn)) {
                    existing.setCompletedAt(null);
                }
            }
            return taskRepository.save(existing);
        });
    }

    @Transactional
    public void batchUpdate(Long userId, List<BatchUpdateItem> items) {
        for (BatchUpdateItem item : items) {
            taskRepository.findByIdAndUserId(item.getId(), userId).ifPresent(task -> {
                if (item.getColumnName() != null) {
                    String oldColumn = task.getColumnName();
                    String newColumn = item.getColumnName();
                    task.setColumnName(newColumn);

                    if ("done".equals(newColumn) && !"done".equals(oldColumn)) {
                        task.setCompletedAt(LocalDateTime.now());
                    } else if (!"done".equals(newColumn) && "done".equals(oldColumn)) {
                        task.setCompletedAt(null);
                    }
                }
                if (item.getSortOrder() != null) {
                    task.setSortOrder(item.getSortOrder());
                }
                taskRepository.save(task);
            });
        }
    }

    public boolean existsByIdAndUser(Long id, Long userId) {
        return taskRepository.existsByIdAndUserId(id, userId);
    }

    public void deleteByIdAndUser(Long id, Long userId) {
        taskRepository.findByIdAndUserId(id, userId).ifPresent(taskRepository::delete);
    }
}
