package com.expenseflow.expenseflow.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import com.expenseflow.expenseflow.model.TransactionType;

public record RecentTransactionResponse(
        Long id,
        String title,
        BigDecimal amount,
        String category,
        TransactionType type,
        LocalDate date
) {}