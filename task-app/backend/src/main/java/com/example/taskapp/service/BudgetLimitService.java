package com.example.taskapp.service;

import com.example.taskapp.entity.BudgetLimit;
import com.example.taskapp.repository.BudgetLimitRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class BudgetLimitService {

    private final BudgetLimitRepository repo;

    public BudgetLimitService(BudgetLimitRepository repo) {
        this.repo = repo;
    }

    public List<BudgetLimit> findByUser(Long userId) {
        return repo.findByUserId(userId);
    }

    public BudgetLimit createOrUpdate(Long userId, String category, Integer monthlyLimit) {
        Optional<BudgetLimit> existing = repo.findByUserIdAndCategory(userId, category);
        if (existing.isPresent()) {
            BudgetLimit bl = existing.get();
            bl.setMonthlyLimit(monthlyLimit);
            return repo.save(bl);
        }
        BudgetLimit bl = new BudgetLimit();
        bl.setUserId(userId);
        bl.setCategory(category);
        bl.setMonthlyLimit(monthlyLimit);
        return repo.save(bl);
    }

    public void deleteByIdAndUser(Long id, Long userId) {
        if (!repo.existsByIdAndUserId(id, userId)) {
            throw new RuntimeException("Budget limit not found");
        }
        repo.deleteById(id);
    }
}
