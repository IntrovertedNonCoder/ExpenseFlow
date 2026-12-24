package com.expenseflow.expenseflow.dto;

import java.math.BigDecimal;

public record MonthlyTrendPoint(
        int month,
        int year,
        String label,
        BigDecimal income,
        BigDecimal expense
) {}
