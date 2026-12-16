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
            String[][] todoTasks = {
                {"プロジェクト計画を作成する", "todo", "high"},
                {"技術スタックを選定する", "todo", "medium"},
                {"要件定義書をレビューする", "todo", "high"},
                {"CI/CDパイプラインを構築する", "todo", "low"},
                {"ユーザー認証機能を設計する", "todo", "medium"},
            };

            String[][] inProgressTasks = {
                {"データベース設計を完了する", "in-progress", "high"},
                {"REST APIのエンドポイントを実装する", "in-progress", "high"},
                {"フロントエンドの画面設計を進める", "in-progress", "medium"},
                {"単体テストを作成する", "in-progress", "low"},
            };

            String[][] doneTasks = {
                {"READMEを更新する", "done", "low"},
                {"開発環境をDockerで構築する", "done", "high"},
                {"Gitリポジトリを作成する", "done", "medium"},
                {"画面仕様書を作成する", "done", "medium"},
            };

            String[][][] allTasks = {todoTasks, inProgressTasks, doneTasks};
            int sortOrder = 0;
            for (String[][] group : allTasks) {
                sortOrder = 0;
                for (String[] data : group) {
                    Task task = new Task();
                    task.setTitle(data[0]);
                    task.setColumnName(data[1]);
                    task.setPriority(data[2]);
                    task.setSortOrder(sortOrder++);
                    taskRepository.save(task);
                }
            }
        }
    }
}
