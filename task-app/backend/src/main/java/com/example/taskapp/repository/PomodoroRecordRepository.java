package com.example.taskapp.repository;

import com.example.taskapp.entity.PomodoroRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface PomodoroRecordRepository extends JpaRepository<PomodoroRecord, Long> {

    List<PomodoroRecord> findByUserIdAndRecordDate(Long userId, LocalDate recordDate);

    List<PomodoroRecord> findByUserIdAndRecordDateBetween(Long userId, LocalDate start, LocalDate end);

    List<PomodoroRecord> findByUserIdAndTaskId(Long userId, Long taskId);

    List<PomodoroRecord> findByUserIdAndTaskIdNotNull(Long userId);
}
