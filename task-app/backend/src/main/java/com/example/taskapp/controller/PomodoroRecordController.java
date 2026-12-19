package com.example.taskapp.controller;

import com.example.taskapp.entity.PomodoroRecord;
import com.example.taskapp.service.PomodoroRecordService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/pomodoro")
public class PomodoroRecordController extends BaseController {

    private final PomodoroRecordService pomodoroService;

    public PomodoroRecordController(PomodoroRecordService pomodoroService) {
        this.pomodoroService = pomodoroService;
    }

    @GetMapping
    public List<PomodoroRecord> getByDate(
            Authentication auth,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return pomodoroService.findByUserAndDate(getUserId(auth), date);
    }

    @GetMapping("/range")
    public List<PomodoroRecord> getByRange(
            Authentication auth,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return pomodoroService.findByUserAndDateRange(getUserId(auth), start, end);
    }

    @GetMapping("/task/{taskId}")
    public List<PomodoroRecord> getByTask(Authentication auth, @PathVariable Long taskId) {
        return pomodoroService.findByUserAndTask(getUserId(auth), taskId);
    }

    @GetMapping("/summary")
    public Map<Long, Integer> getSummary(Authentication auth) {
        return pomodoroService.findAllByUserWithTask(getUserId(auth)).stream()
                .collect(Collectors.groupingBy(
                        PomodoroRecord::getTaskId,
                        Collectors.summingInt(PomodoroRecord::getDuration)
                ));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PomodoroRecord create(@RequestBody PomodoroRecord record, Authentication auth) {
        record.setUserId(getUserId(auth));
        return pomodoroService.save(record);
    }
}
