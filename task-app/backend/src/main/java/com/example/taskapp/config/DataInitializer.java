package com.example.taskapp.config;

import com.example.taskapp.entity.Task;
import com.example.taskapp.repository.TaskRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final TaskRepository taskRepository;

    public DataInitializer(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @Override
    public void run(String... args) {
        if (taskRepository.count() == 0) {
            Task task1 = new Task();
            task1.setTitle("プロジェクト計画を作成する");
            task1.setColumnName("todo");

            Task task2 = new Task();
            task2.setTitle("データベース設計を完了する");
            task2.setColumnName("in_progress");

            Task task3 = new Task();
            task3.setTitle("READMEを更新する");
            task3.setColumnName("done");

            taskRepository.save(task1);
            taskRepository.save(task2);
            taskRepository.save(task3);
        }
    }
}
