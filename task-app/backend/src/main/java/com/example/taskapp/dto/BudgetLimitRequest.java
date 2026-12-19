package com.example.taskapp.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class BudgetLimitRequest {

    @NotBlank(message = "カテゴリを選択してください")
    private String category;

    @NotNull(message = "上限金額を入力してください")
    @Min(value = 1, message = "上限金額は1円以上で入力してください")
    private Integer monthlyLimit;

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public Integer getMonthlyLimit() { return monthlyLimit; }
    public void setMonthlyLimit(Integer monthlyLimit) { this.monthlyLimit = monthlyLimit; }
}
