package com.example.taskapp.service;

import com.example.taskapp.entity.Transaction;
import com.example.taskapp.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
public class TransactionService {

    private final TransactionRepository repo;

    public TransactionService(TransactionRepository repo) {
        this.repo = repo;
    }

    public List<Transaction> findByUserAndMonth(Long userId, int year, int month) {
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());
        return repo.findByUserIdAndTransactionDateBetweenOrderByTransactionDateDesc(userId, start, end);
    }

    public List<Transaction> findByUserAndDateRange(Long userId, LocalDate start, LocalDate end) {
        return repo.findByUserIdAndTransactionDateBetweenOrderByTransactionDateDesc(userId, start, end);
    }

    public List<Transaction> findAllByUser(Long userId) {
        return repo.findByUserIdOrderByTransactionDateDesc(userId);
    }

    public Transaction create(Long userId, Transaction transaction) {
        transaction.setUserId(userId);
        return repo.save(transaction);
    }

    public Transaction update(Long id, Long userId, Transaction updated) {
        Transaction existing = repo.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new RuntimeException("Transaction not found"));
        existing.setType(updated.getType());
        existing.setCategory(updated.getCategory());
        existing.setAmount(updated.getAmount());
        existing.setTransactionDate(updated.getTransactionDate());
        existing.setMemo(updated.getMemo());
        return repo.save(existing);
    }

    public void deleteByIdAndUser(Long id, Long userId) {
        if (!repo.existsByIdAndUserId(id, userId)) {
            throw new RuntimeException("Transaction not found");
        }
        repo.deleteById(id);
    }
}
