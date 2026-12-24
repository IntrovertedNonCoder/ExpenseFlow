package com.expenseflow.expenseflow.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.expenseflow.expenseflow.model.TransactionType;

public record TransactionResponse(
        Long id,
        String title,
        BigDecimal amount,
        String currency,
        Long categoryId,
        String category,
        TransactionType type,
        LocalDate date
) {}