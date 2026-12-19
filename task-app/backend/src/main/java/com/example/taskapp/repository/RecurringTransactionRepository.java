package com.example.taskapp.repository;

import com.example.taskapp.entity.RecurringTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RecurringTransactionRepository extends JpaRepository<RecurringTransaction, Long> {
    List<RecurringTransaction> findByUserIdAndActiveTrue(Long userId);
    List<RecurringTransaction> findByUserId(Long userId);
    Optional<RecurringTransaction> findByIdAndUserId(Long id, Long userId);
    boolean existsByIdAndUserId(Long id, Long userId);
}
