package com.example.taskapp.service;

import com.example.taskapp.entity.RecurringTransaction;
import com.example.taskapp.entity.Transaction;
import com.example.taskapp.repository.RecurringTransactionRepository;
import com.example.taskapp.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
public class RecurringTransactionService {

    private final RecurringTransactionRepository recurringRepo;
    private final TransactionRepository transactionRepo;

    public RecurringTransactionService(RecurringTransactionRepository recurringRepo,
                                        TransactionRepository transactionRepo) {
        this.recurringRepo = recurringRepo;
        this.transactionRepo = transactionRepo;
    }

    public List<RecurringTransaction> findByUser(Long userId) {
        return recurringRepo.findByUserId(userId);
    }

    public RecurringTransaction create(Long userId, RecurringTransaction rt) {
        rt.setUserId(userId);
        rt.setActive(true);
        return recurringRepo.save(rt);
    }

    public RecurringTransaction update(Long id, Long userId, RecurringTransaction updated) {
        RecurringTransaction existing = recurringRepo.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new RuntimeException("Recurring transaction not found"));
        existing.setType(updated.getType());
        existing.setCategory(updated.getCategory());
        existing.setAmount(updated.getAmount());
        existing.setDayOfMonth(updated.getDayOfMonth());
        existing.setMemo(updated.getMemo());
        return recurringRepo.save(existing);
    }

    public void deleteByIdAndUser(Long id, Long userId) {
        if (!recurringRepo.existsByIdAndUserId(id, userId)) {
            throw new RuntimeException("Recurring transaction not found");
        }
        recurringRepo.deleteById(id);
    }

    public void generateForMonth(Long userId, int year, int month) {
        List<RecurringTransaction> actives = recurringRepo.findByUserIdAndActiveTrue(userId);
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());

        List<Transaction> existing = transactionRepo
            .findByUserIdAndTransactionDateBetweenOrderByTransactionDateDesc(userId, start, end);

        for (RecurringTransaction rt : actives) {
            int day = Math.min(rt.getDayOfMonth(), start.lengthOfMonth());
            LocalDate date = LocalDate.of(year, month, day);
            String recurringMemo = rt.getMemo() != null ? rt.getMemo() : "";
            String marker = "[自動] " + recurringMemo;

            boolean alreadyExists = existing.stream().anyMatch(t ->
                t.getCategory().equals(rt.getCategory()) &&
                t.getAmount().equals(rt.getAmount()) &&
                t.getType().equals(rt.getType()) &&
                t.getMemo() != null && t.getMemo().startsWith("[自動]") &&
                t.getTransactionDate().equals(date)
            );

            if (!alreadyExists) {
                Transaction t = new Transaction();
                t.setUserId(userId);
                t.setType(rt.getType());
                t.setCategory(rt.getCategory());
                t.setAmount(rt.getAmount());
                t.setTransactionDate(date);
                t.setMemo(marker.trim());
                transactionRepo.save(t);
            }
        }
    }
}
