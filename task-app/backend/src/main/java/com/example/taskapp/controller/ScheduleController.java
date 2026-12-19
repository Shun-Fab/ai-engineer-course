package com.example.taskapp.controller;

import com.example.taskapp.dto.ScheduleRequest;
import com.example.taskapp.entity.Schedule;
import com.example.taskapp.repository.UserRepository;
import com.example.taskapp.service.ScheduleService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/schedules")
public class ScheduleController {

    private final ScheduleService scheduleService;
    private final UserRepository userRepository;

    public ScheduleController(ScheduleService scheduleService, UserRepository userRepository) {
        this.scheduleService = scheduleService;
        this.userRepository = userRepository;
    }

    private Long getUserId(Authentication auth) {
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
    }

    @GetMapping
    public List<Schedule> getAll(Authentication auth,
                                 @RequestParam(required = false) Integer year,
                                 @RequestParam(required = false) Integer month) {
        Long userId = getUserId(auth);
        if (year != null && month != null) {
            return scheduleService.findByUserAndMonth(userId, year, month);
        }
        return scheduleService.findAllByUser(userId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Schedule> getById(@PathVariable Long id, Authentication auth) {
        return scheduleService.findByIdAndUser(id, getUserId(auth))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Schedule> create(@Valid @RequestBody ScheduleRequest request, Authentication auth) {
        Schedule created = scheduleService.create(getUserId(auth), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Schedule> update(@PathVariable Long id,
                                           @Valid @RequestBody ScheduleRequest request,
                                           Authentication auth) {
        return scheduleService.update(id, getUserId(auth), request)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication auth) {
        if (scheduleService.deleteByIdAndUser(id, getUserId(auth))) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
