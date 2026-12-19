package com.example.taskapp.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Map<String, String> FIELD_NAMES = Map.ofEntries(
            Map.entry("email", "メールアドレス"),
            Map.entry("password", "パスワード"),
            Map.entry("username", "ユーザー名"),
            Map.entry("title", "タイトル"),
            Map.entry("type", "種別"),
            Map.entry("category", "カテゴリ"),
            Map.entry("amount", "金額"),
            Map.entry("transactionDate", "日付"),
            Map.entry("monthlyLimit", "上限金額"),
            Map.entry("dayOfMonth", "毎月の日付"),
            Map.entry("memo", "メモ")
    );

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidation(MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(fe -> {
                    String field = FIELD_NAMES.getOrDefault(fe.getField(), fe.getField());
                    return field + "の入力内容を確認してください";
                })
                .orElse("入力内容を確認してください");

        return ResponseEntity.badRequest().body(Map.of("error", message));
    }
}
