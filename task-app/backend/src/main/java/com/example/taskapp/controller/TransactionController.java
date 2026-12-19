package com.example.taskapp.controller;

import com.example.taskapp.dto.TransactionRequest;
import com.example.taskapp.entity.Transaction;
import com.example.taskapp.repository.UserRepository;
import com.example.taskapp.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;
    private final UserRepository userRepository;

    public TransactionController(TransactionService transactionService, UserRepository userRepository) {
        this.transactionService = transactionService;
        this.userRepository = userRepository;
    }

    private Long getUserId(Authentication auth) {
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
    }

    @GetMapping
    public List<Transaction> getAll(Authentication auth,
                                     @RequestParam(required = false) Integer year,
                                     @RequestParam(required = false) Integer month) {
        Long userId = getUserId(auth);
        if (year != null && month != null) {
            return transactionService.findByUserAndMonth(userId, year, month);
        }
        return transactionService.findAllByUser(userId);
    }

    @PostMapping
    public ResponseEntity<Transaction> create(@Valid @RequestBody TransactionRequest request, Authentication auth) {
        Transaction t = new Transaction();
        t.setType(request.getType());
        t.setCategory(request.getCategory());
        t.setAmount(request.getAmount());
        t.setTransactionDate(request.getTransactionDate());
        t.setMemo(request.getMemo());
        Transaction created = transactionService.create(getUserId(auth), t);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Transaction> update(@PathVariable Long id,
                                               @Valid @RequestBody TransactionRequest request,
                                               Authentication auth) {
        Transaction t = new Transaction();
        t.setType(request.getType());
        t.setCategory(request.getCategory());
        t.setAmount(request.getAmount());
        t.setTransactionDate(request.getTransactionDate());
        t.setMemo(request.getMemo());
        Transaction updated = transactionService.update(id, getUserId(auth), t);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication auth) {
        transactionService.deleteByIdAndUser(id, getUserId(auth));
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/summary")
    public List<Map<String, Object>> getMonthlySummary(Authentication auth,
                                                        @RequestParam(defaultValue = "6") int months) {
        Long userId = getUserId(auth);
        LocalDate now = LocalDate.now();
        LocalDate start = now.minusMonths(months - 1).withDayOfMonth(1);
        LocalDate end = now.withDayOfMonth(now.lengthOfMonth());

        List<Transaction> allTxns = transactionService.findByUserAndDateRange(userId, start, end);

        List<Map<String, Object>> result = new java.util.ArrayList<>();
        for (int i = months - 1; i >= 0; i--) {
            LocalDate target = now.minusMonths(i);
            int y = target.getYear();
            int m = target.getMonthValue();

            int income = allTxns.stream()
                .filter(t -> t.getTransactionDate().getYear() == y && t.getTransactionDate().getMonthValue() == m && "income".equals(t.getType()))
                .mapToInt(Transaction::getAmount).sum();
            int expense = allTxns.stream()
                .filter(t -> t.getTransactionDate().getYear() == y && t.getTransactionDate().getMonthValue() == m && "expense".equals(t.getType()))
                .mapToInt(Transaction::getAmount).sum();

            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("year", y);
            entry.put("month", m);
            entry.put("income", income);
            entry.put("expense", expense);
            result.add(entry);
        }
        return result;
    }
}
