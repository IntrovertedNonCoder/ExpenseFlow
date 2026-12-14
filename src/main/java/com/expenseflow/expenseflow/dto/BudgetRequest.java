package com.expenseflow.expenseflow.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record BudgetRequest(

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Budget must be greater than zero")
    BigDecimal amount,

    @NotNull(message = "Category ID is required")
    Long categoryId,

    @NotNull(message = "Month is required")
    @Min(value = 1, message = "Month must be between 1 and 12")
    @Max(value = 12, message = "Month must be between 1 and 12")
    Integer month,

    @NotNull(message = "Year is required")
    @Min(value = 2020, message = "Invalid year")
    @Max(value = 2100, message = "Invalid year")
    Integer year

) {}
