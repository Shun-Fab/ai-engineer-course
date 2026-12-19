package com.example.taskapp.controller;

import com.example.taskapp.dto.BatchUpdateItem;
import com.example.taskapp.dto.TaskUpdateRequest;
import com.example.taskapp.entity.Task;
import com.example.taskapp.repository.UserRepository;
import com.example.taskapp.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;
    private final UserRepository userRepository;

    public TaskController(TaskService taskService, UserRepository userRepository) {
        this.taskService = taskService;
        this.userRepository = userRepository;
    }

    private Long getUserId(Authentication auth) {
        String email = (String) auth.getPrincipal();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
    }

    @GetMapping
    public List<Task> getAll(Authentication auth) {
        return taskService.findAllByUser(getUserId(auth));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Task create(@Valid @RequestBody Task task, Authentication auth) {
        task.setUserId(getUserId(auth));
        return taskService.save(task);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Task> getById(@PathVariable Long id, Authentication auth) {
        return taskService.findByIdAndUser(id, getUserId(auth))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> update(@PathVariable Long id,
                                       @Valid @RequestBody TaskUpdateRequest request,
                                       Authentication auth) {
        return taskService.update(id, getUserId(auth), request)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/batch")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void batchUpdate(@RequestBody List<BatchUpdateItem> items, Authentication auth) {
        taskService.batchUpdate(getUserId(auth), items);
    }

    @GetMapping("/archived")
    public List<Task> getArchived(Authentication auth) {
        return taskService.findArchivedByUser(getUserId(auth));
    }

    @PatchMapping("/{id}/archive")
    public ResponseEntity<Task> archive(@PathVariable Long id, Authentication auth) {
        return taskService.archive(id, getUserId(auth))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/restore")
    public ResponseEntity<Task> restore(@PathVariable Long id, Authentication auth) {
        return taskService.restore(id, getUserId(auth))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication auth) {
        Long userId = getUserId(auth);
        if (!taskService.existsByIdAndUser(id, userId)) {
            return ResponseEntity.notFound().build();
        }
        taskService.deleteByIdAndUser(id, userId);
        return ResponseEntity.noContent().build();
    }
}
