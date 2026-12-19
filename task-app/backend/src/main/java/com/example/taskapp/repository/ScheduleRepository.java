package com.example.taskapp.repository;

import com.example.taskapp.entity.Schedule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface ScheduleRepository extends JpaRepository<Schedule, Long> {
    List<Schedule> findByUserIdAndStartAtBetween(Long userId, LocalDateTime from, LocalDateTime to);
    List<Schedule> findByUserId(Long userId);
    Optional<Schedule> findByIdAndUserId(Long id, Long userId);
    boolean existsByIdAndUserId(Long id, Long userId);
}
