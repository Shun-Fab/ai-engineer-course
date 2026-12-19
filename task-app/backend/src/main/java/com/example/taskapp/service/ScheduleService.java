package com.example.taskapp.service;

import com.example.taskapp.dto.ScheduleRequest;
import com.example.taskapp.entity.Schedule;
import com.example.taskapp.repository.ScheduleRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ScheduleService {

    private final ScheduleRepository repository;

    public ScheduleService(ScheduleRepository repository) {
        this.repository = repository;
    }

    public List<Schedule> findByUserAndMonth(Long userId, int year, int month) {
        LocalDateTime from = LocalDateTime.of(year, month, 1, 0, 0);
        LocalDateTime to = from.plusMonths(1);
        return repository.findByUserIdAndStartAtBetween(userId, from, to);
    }

    public List<Schedule> findAllByUser(Long userId) {
        return repository.findByUserId(userId);
    }

    public Optional<Schedule> findByIdAndUser(Long id, Long userId) {
        return repository.findByIdAndUserId(id, userId);
    }

    public Schedule create(Long userId, ScheduleRequest request) {
        Schedule schedule = new Schedule();
        schedule.setUserId(userId);
        applyRequest(schedule, request);
        return repository.save(schedule);
    }

    public Optional<Schedule> update(Long id, Long userId, ScheduleRequest request) {
        return repository.findByIdAndUserId(id, userId).map(schedule -> {
            applyRequest(schedule, request);
            return repository.save(schedule);
        });
    }

    public boolean deleteByIdAndUser(Long id, Long userId) {
        if (!repository.existsByIdAndUserId(id, userId)) return false;
        repository.deleteById(id);
        return true;
    }

    private void applyRequest(Schedule schedule, ScheduleRequest request) {
        schedule.setTitle(request.getTitle());
        schedule.setDescription(request.getDescription());
        schedule.setStartAt(request.getStartAt());
        schedule.setEndAt(request.getEndAt());
        schedule.setAllDay(request.isAllDay());
        if (request.getColor() != null) schedule.setColor(request.getColor());
    }
}
