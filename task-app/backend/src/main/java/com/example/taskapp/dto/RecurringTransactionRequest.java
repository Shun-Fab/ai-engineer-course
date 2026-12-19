package com.example.taskapp.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class RecurringTransactionRequest {

    @NotBlank(message = "種別を選択してください")
    private String type;

    @NotBlank(message = "カテゴリを選択してください")
    private String category;

    @NotNull(message = "金額を入力してください")
    @Min(value = 1, message = "金額は1円以上で入力してください")
    private Integer amount;

    @NotNull(message = "毎月の日付を入力してください")
    @Min(value = 1, message = "日付は1〜28の範囲で入力してください")
    @Max(value = 28, message = "日付は1〜28の範囲で入力してください")
    private Integer dayOfMonth;

    private String memo;

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public Integer getAmount() { return amount; }
    public void setAmount(Integer amount) { this.amount = amount; }
    public Integer getDayOfMonth() { return dayOfMonth; }
    public void setDayOfMonth(Integer dayOfMonth) { this.dayOfMonth = dayOfMonth; }
    public String getMemo() { return memo; }
    public void setMemo(String memo) { this.memo = memo; }
}
