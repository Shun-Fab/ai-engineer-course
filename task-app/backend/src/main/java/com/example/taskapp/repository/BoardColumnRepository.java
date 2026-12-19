package com.example.taskapp.repository;

import com.example.taskapp.entity.BoardColumn;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BoardColumnRepository extends JpaRepository<BoardColumn, Long> {
    List<BoardColumn> findByUserIdOrderBySortOrder(Long userId);
    Optional<BoardColumn> findByIdAndUserId(Long id, Long userId);
    Optional<BoardColumn> findByUserIdAndColumnId(Long userId, String columnId);
    boolean existsByUserId(Long userId);
}
