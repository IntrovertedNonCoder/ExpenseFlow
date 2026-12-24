package com.expenseflow.expenseflow.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.expenseflow.expenseflow.model.TransactionType;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record TransactionRequest(

    @NotBlank(message = "Title cannot be empty")
    @Size(max = 50, message = "Title can not exceed 50 characters")
    String title,

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01",message = "Amount must be greater than zero")
    @DecimalMax(value = "1000000" ,message = "Amount should be less than 1000000")
    BigDecimal amount,

    @NotNull(message = "Category ID is required")
    Long categoryId,

    @NotNull(message = "Transaction type is required")
    TransactionType type,

    @NotNull(message = "Date is required")
    LocalDate date,

    @Size(max = 3, message = "Currency must be a 3-letter code")
    String currency

) {}
