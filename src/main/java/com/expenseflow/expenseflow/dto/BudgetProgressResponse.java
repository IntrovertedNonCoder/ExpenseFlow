package com.expenseflow.expenseflow.dto;

import java.math.BigDecimal;

public record BudgetProgressResponse(
    Long budgetId,
    String category,
    BigDecimal budgetAmount,
    BigDecimal spentAmount,
    BigDecimal remainingAmount,
    BigDecimal percentageUsed,
    String status
) {}