package com.example.taskapp.service;

import com.example.taskapp.entity.Task;
import com.example.taskapp.repository.TaskRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public List<Task> findAll() {
        return taskRepository.findAll();
    }

    public Optional<Task> findById(Long id) {
        return taskRepository.findById(id);
    }

    public Task save(Task task) {
        return taskRepository.save(task);
    }

    public Optional<Task> update(Long id, Map<String, Object> fields) {
        return taskRepository.findById(id).map(existing -> {
            if (fields.containsKey("title")) {
                existing.setTitle((String) fields.get("title"));
            }
            if (fields.containsKey("description")) {
                existing.setDescription((String) fields.get("description"));
            }
            if (fields.containsKey("priority")) {
                existing.setPriority((String) fields.get("priority"));
            }
            if (fields.containsKey("sortOrder")) {
                existing.setSortOrder(((Number) fields.get("sortOrder")).intValue());
            }
            if (fields.containsKey("deadline")) {
                Object dl = fields.get("deadline");
                existing.setDeadline(dl != null ? LocalDate.parse((String) dl) : null);
            }
            if (fields.containsKey("columnName")) {
                String oldColumn = existing.getColumnName();
                String newColumn = (String) fields.get("columnName");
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

    public void deleteById(Long id) {
        taskRepository.deleteById(id);
    }
}
