package com.example.taskapp.controller;

import com.example.taskapp.entity.BoardColumn;
import com.example.taskapp.repository.UserRepository;
import com.example.taskapp.service.BoardColumnService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/columns")
public class BoardColumnController {

    private final BoardColumnService service;
    private final UserRepository userRepository;

    public BoardColumnController(BoardColumnService service, UserRepository userRepository) {
        this.service = service;
        this.userRepository = userRepository;
    }

    private Long getUserId(Authentication auth) {
        String email = (String) auth.getPrincipal();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
    }

    @GetMapping
    public List<BoardColumn> getAll(Authentication auth) {
        return service.findByUser(getUserId(auth));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BoardColumn create(@RequestBody Map<String, String> body, Authentication auth) {
        String label = body.get("label");
        if (label == null || label.isBlank()) {
            throw new RuntimeException("Label is required");
        }
        return service.create(getUserId(auth), label.trim());
    }

    @PutMapping("/{id}")
    public BoardColumn update(@PathVariable Long id,
                              @RequestBody Map<String, String> body,
                              Authentication auth) {
        String label = body.get("label");
        if (label == null || label.isBlank()) {
            throw new RuntimeException("Label is required");
        }
        return service.update(id, getUserId(auth), label.trim());
    }

    @PatchMapping("/reorder")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reorder(@RequestBody List<Long> orderedIds, Authentication auth) {
        service.reorder(getUserId(auth), orderedIds);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication auth) {
        service.delete(id, getUserId(auth));
        return ResponseEntity.noContent().build();
    }
}
