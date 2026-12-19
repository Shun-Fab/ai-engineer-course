package com.example.taskapp.controller;

import com.example.taskapp.dto.BudgetLimitRequest;
import com.example.taskapp.entity.BudgetLimit;
import com.example.taskapp.service.BudgetLimitService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/budget-limits")
public class BudgetLimitController extends BaseController {

    private final BudgetLimitService service;

    public BudgetLimitController(BudgetLimitService service) {
        this.service = service;
    }

    @GetMapping
    public List<BudgetLimit> getAll(Authentication auth) {
        return service.findByUser(getUserId(auth));
    }

    @PostMapping
    public ResponseEntity<BudgetLimit> createOrUpdate(@Valid @RequestBody BudgetLimitRequest request,
                                                       Authentication auth) {
        BudgetLimit bl = service.createOrUpdate(getUserId(auth), request.getCategory(), request.getMonthlyLimit());
        return ResponseEntity.status(HttpStatus.CREATED).body(bl);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication auth) {
        service.deleteByIdAndUser(id, getUserId(auth));
        return ResponseEntity.noContent().build();
    }
}
