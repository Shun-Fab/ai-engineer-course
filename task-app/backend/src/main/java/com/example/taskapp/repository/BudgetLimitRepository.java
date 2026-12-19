package com.example.taskapp.repository;

import com.example.taskapp.entity.BudgetLimit;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BudgetLimitRepository extends JpaRepository<BudgetLimit, Long> {
    List<BudgetLimit> findByUserId(Long userId);
    Optional<BudgetLimit> findByUserIdAndCategory(Long userId, String category);
    Optional<BudgetLimit> findByIdAndUserId(Long id, Long userId);
    boolean existsByIdAndUserId(Long id, Long userId);
}
