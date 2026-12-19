package com.example.taskapp.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "board_columns", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"user_id", "column_id"})
})
public class BoardColumn {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "column_id", nullable = false, length = 50)
    private String columnId;

    @Column(nullable = false, length = 50)
    private String label;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder;

    @Column(nullable = false)
    private Boolean deletable = true;

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getColumnId() { return columnId; }
    public void setColumnId(String columnId) { this.columnId = columnId; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public Integer getSortOrder() { return sortOrder; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }
    public Boolean getDeletable() { return deletable; }
    public void setDeletable(Boolean deletable) { this.deletable = deletable; }
}
