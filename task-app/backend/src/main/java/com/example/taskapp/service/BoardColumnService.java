package com.example.taskapp.service;

import com.example.taskapp.entity.BoardColumn;
import com.example.taskapp.repository.BoardColumnRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class BoardColumnService {

    private final BoardColumnRepository repo;

    public BoardColumnService(BoardColumnRepository repo) {
        this.repo = repo;
    }

    public List<BoardColumn> findByUser(Long userId) {
        if (!repo.existsByUserId(userId)) {
            seedDefaults(userId);
        }
        return repo.findByUserIdOrderBySortOrder(userId);
    }

    public BoardColumn create(Long userId, String label) {
        List<BoardColumn> existing = repo.findByUserIdOrderBySortOrder(userId);
        int doneIndex = -1;
        for (int i = 0; i < existing.size(); i++) {
            if ("done".equals(existing.get(i).getColumnId())) {
                doneIndex = i;
                break;
            }
        }

        String columnId = "custom-" + System.currentTimeMillis();
        BoardColumn col = new BoardColumn();
        col.setUserId(userId);
        col.setColumnId(columnId);
        col.setLabel(label);
        col.setDeletable(true);

        if (doneIndex >= 0) {
            col.setSortOrder(doneIndex);
            existing.get(doneIndex).setSortOrder(doneIndex + 1);
            repo.save(existing.get(doneIndex));
        } else {
            col.setSortOrder(existing.size());
        }

        return repo.save(col);
    }

    public BoardColumn update(Long id, Long userId, String label) {
        BoardColumn col = repo.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new RuntimeException("Column not found"));
        col.setLabel(label);
        return repo.save(col);
    }

    public void delete(Long id, Long userId) {
        BoardColumn col = repo.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new RuntimeException("Column not found"));
        if (!col.getDeletable()) {
            throw new RuntimeException("This column cannot be deleted");
        }
        repo.delete(col);
    }

    public void reorder(Long userId, List<Long> orderedIds) {
        List<BoardColumn> columns = repo.findByUserIdOrderBySortOrder(userId);
        BoardColumn doneCol = null;
        for (BoardColumn c : columns) {
            if ("done".equals(c.getColumnId())) {
                doneCol = c;
                break;
            }
        }

        int order = 0;
        for (Long id : orderedIds) {
            for (BoardColumn c : columns) {
                if (c.getId().equals(id) && !"done".equals(c.getColumnId())) {
                    c.setSortOrder(order++);
                    repo.save(c);
                    break;
                }
            }
        }
        if (doneCol != null) {
            doneCol.setSortOrder(order);
            repo.save(doneCol);
        }
    }

    private void seedDefaults(Long userId) {
        String[][] defaults = {
            {"backlog", "予定", "true"},
            {"todo", "今週やる", "true"},
            {"in-progress", "進行中", "true"},
            {"review", "もうすぐ", "true"},
            {"done", "完了", "false"},
        };
        for (int i = 0; i < defaults.length; i++) {
            BoardColumn col = new BoardColumn();
            col.setUserId(userId);
            col.setColumnId(defaults[i][0]);
            col.setLabel(defaults[i][1]);
            col.setSortOrder(i);
            col.setDeletable(Boolean.parseBoolean(defaults[i][2]));
            repo.save(col);
        }
    }
}
