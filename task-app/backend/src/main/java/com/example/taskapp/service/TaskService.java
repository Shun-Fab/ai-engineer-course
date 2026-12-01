package com.example.taskapp.service;

import com.example.taskapp.dto.TaskRequest;
import com.example.taskapp.entity.Task;
import com.example.taskapp.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @Transactional(readOnly = true)
    public List<Task> getAllTasks() {
        return taskRepository.findAllOrdered();
    }

    public Task createTask(TaskRequest req) {
        Task task = new Task();
        task.setTitle(req.getTitle());
        task.setDescription(req.getDescription() != null ? req.getDescription() : "");
        task.setColumnName(req.getColumnName() != null ? req.getColumnName() : "todo");
        task.setPriority(req.getPriority() != null ? req.getPriority() : "medium");
        task.setSortOrder(req.getSortOrder() != null ? req.getSortOrder() : 0);
        return taskRepository.save(task);
    }

    public Task updateTask(Long id, TaskRequest req) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found: " + id));

        boolean wasInDone = "done".equals(task.getColumnName());

        if (req.getTitle() != null) task.setTitle(req.getTitle());
        if (req.getDescription() != null) task.setDescription(req.getDescription());
        if (req.getColumnName() != null) task.setColumnName(req.getColumnName());
        if (req.getPriority() != null) task.setPriority(req.getPriority());
        if (req.getSortOrder() != null) task.setSortOrder(req.getSortOrder());

        boolean isNowDone = "done".equals(task.getColumnName());
        if (!wasInDone && isNowDone) {
            task.setCompletedAt(LocalDateTime.now());
        } else if (wasInDone && !isNowDone) {
            task.setCompletedAt(null);
        }

        return taskRepository.save(task);
    }

    public void deleteTask(Long id) {
        taskRepository.deleteById(id);
    }
}
