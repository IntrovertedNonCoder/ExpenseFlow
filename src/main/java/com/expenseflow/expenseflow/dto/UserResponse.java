package com.expenseflow.expenseflow.dto;

public record UserResponse(
    Long id,
    String name,
    String email
) {}