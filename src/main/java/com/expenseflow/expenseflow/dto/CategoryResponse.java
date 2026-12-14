package com.expenseflow.expenseflow.dto;

import com.expenseflow.expenseflow.model.TransactionType;

public record CategoryResponse(
    Long id,
    String name,
    TransactionType type
) {}