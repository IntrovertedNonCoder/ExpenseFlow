package com.expenseflow.expenseflow.dto;

public record AuthResponse(
    Long id,
    String name,
    String email,
    String token
) {}