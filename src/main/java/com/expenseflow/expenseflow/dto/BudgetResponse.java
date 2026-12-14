package com.expenseflow.expenseflow.dto;

import java.math.BigDecimal;

public record BudgetResponse(
    Long id,
    BigDecimal amount,
    Long categoryId,
    String category,
    Integer month,
    Integer year
) {}
