package com.example.taskapp.controller;

import com.example.taskapp.dto.RecurringTransactionRequest;
import com.example.taskapp.entity.RecurringTransaction;
import com.example.taskapp.repository.UserRepository;
import com.example.taskapp.service.RecurringTransactionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recurring-transactions")
public class RecurringTransactionController {

    private final RecurringTransactionService service;
    private final UserRepository userRepository;

    public RecurringTransactionController(RecurringTransactionService service, UserRepository userRepository) {
        this.service = service;
        this.userRepository = userRepository;
    }

    private Long getUserId(Authentication auth) {
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
    }

    @GetMapping
    public List<RecurringTransaction> getAll(Authentication auth) {
        return service.findByUser(getUserId(auth));
    }

    @PostMapping
    public ResponseEntity<RecurringTransaction> create(@Valid @RequestBody RecurringTransactionRequest request,
                                                        Authentication auth) {
        RecurringTransaction rt = new RecurringTransaction();
        rt.setType(request.getType());
        rt.setCategory(request.getCategory());
        rt.setAmount(request.getAmount());
        rt.setDayOfMonth(request.getDayOfMonth());
        rt.setMemo(request.getMemo());
        RecurringTransaction created = service.create(getUserId(auth), rt);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<RecurringTransaction> update(@PathVariable Long id,
                                                        @Valid @RequestBody RecurringTransactionRequest request,
                                                        Authentication auth) {
        RecurringTransaction rt = new RecurringTransaction();
        rt.setType(request.getType());
        rt.setCategory(request.getCategory());
        rt.setAmount(request.getAmount());
        rt.setDayOfMonth(request.getDayOfMonth());
        rt.setMemo(request.getMemo());
        RecurringTransaction updated = service.update(id, getUserId(auth), rt);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication auth) {
        service.deleteByIdAndUser(id, getUserId(auth));
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/generate")
    public ResponseEntity<Void> generate(@RequestParam int year, @RequestParam int month, Authentication auth) {
        service.generateForMonth(getUserId(auth), year, month);
        return ResponseEntity.ok().build();
    }
}
