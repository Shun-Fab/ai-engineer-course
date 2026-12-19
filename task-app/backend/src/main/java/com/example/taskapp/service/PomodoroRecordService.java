package com.example.taskapp.service;

import com.example.taskapp.entity.PomodoroRecord;
import com.example.taskapp.repository.PomodoroRecordRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class PomodoroRecordService {

    private final PomodoroRecordRepository repository;

    public PomodoroRecordService(PomodoroRecordRepository repository) {
        this.repository = repository;
    }

    public PomodoroRecord save(PomodoroRecord record) {
        return repository.save(record);
    }

    public List<PomodoroRecord> findByUserAndDate(Long userId, LocalDate date) {
        return repository.findByUserIdAndRecordDate(userId, date);
    }

    public List<PomodoroRecord> findByUserAndDateRange(Long userId, LocalDate start, LocalDate end) {
        return repository.findByUserIdAndRecordDateBetween(userId, start, end);
    }

    public List<PomodoroRecord> findByUserAndTask(Long userId, Long taskId) {
        return repository.findByUserIdAndTaskId(userId, taskId);
    }

    public List<PomodoroRecord> findAllByUserWithTask(Long userId) {
        return repository.findByUserIdAndTaskIdNotNull(userId);
    }
}
