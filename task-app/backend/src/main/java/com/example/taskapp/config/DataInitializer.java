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
                {"プロジェクト計画を作成する", "todo"},
                {"技術スタックを選定する", "todo"},
                {"要件定義書をレビューする", "todo"},
                {"CI/CDパイプラインを構築する", "todo"},
                {"ユーザー認証機能を設計する", "todo"},
            };

            String[][] inProgressTasks = {
                {"データベース設計を完了する", "in_progress"},
                {"REST APIのエンドポイントを実装する", "in_progress"},
                {"フロントエンドの画面設計を進める", "in_progress"},
                {"単体テストを作成する", "in_progress"},
            };

            String[][] doneTasks = {
                {"READMEを更新する", "done"},
                {"開発環境をDockerで構築する", "done"},
                {"Gitリポジトリを作成する", "done"},
                {"画面仕様書を作成する", "done"},
            };

            String[][][] allTasks = {todoTasks, inProgressTasks, doneTasks};
            for (String[][] group : allTasks) {
                for (String[] data : group) {
                    Task task = new Task();
                    task.setTitle(data[0]);
                    task.setColumnName(data[1]);
                    taskRepository.save(task);
                }
            }
        }
    }
}
