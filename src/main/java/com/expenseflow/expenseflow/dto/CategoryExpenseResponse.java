package com.expenseflow.expenseflow.dto;

import java.math.BigDecimal;

public record CategoryExpenseResponse(
        Long categoryId,
        String categoryName,
        BigDecimal totalAmount
) {}