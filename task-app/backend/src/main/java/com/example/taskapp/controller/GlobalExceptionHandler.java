package com.example.taskapp.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Map<String, String> FIELD_NAMES = Map.of(
            "email", "メールアドレス",
            "password", "パスワード",
            "username", "ユーザー名",
            "title", "タイトル"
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
