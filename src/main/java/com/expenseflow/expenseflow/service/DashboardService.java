package com.expenseflow.expenseflow.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.expenseflow.expenseflow.dto.*;
import com.expenseflow.expenseflow.exception.InvalidDateRangeException;
import com.expenseflow.expenseflow.model.Transaction;
import com.expenseflow.expenseflow.model.TransactionType;
import com.expenseflow.expenseflow.repository.TransactionRepository;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final TransactionRepository repository;
    private final CurrentUserService currentUserService;

    public DashboardService(
            TransactionRepository repository,
            CurrentUserService currentUserService) {
        this.repository = repository;
        this.currentUserService = currentUserService;
    }

    private void validateMonthYear(int month, int year) {
        if (month < 1 || month > 12) {
                throw new InvalidDateRangeException("Month must be between 1 and 12");
        }

        if (year < 2020 || year > 2100) {
                throw new InvalidDateRangeException("Year must be between 2020 and 2100");
        }
        }
    public DashboardSummaryResponse getSummary(int month, int year) {
        validateMonthYear(month, year);
        Long userId = currentUserService.getCurrentUserId();

        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.plusMonths(1).atDay(1);

        BigDecimal income = repository.calculateTotalByType(userId, TransactionType.INCOME, startDate, endDate);

        BigDecimal expense = repository.calculateTotalByType(userId, TransactionType.EXPENSE, startDate, endDate);

        long count = repository.countMonthlyTransactions(userId, startDate, endDate);

        return new DashboardSummaryResponse(
                income,
                expense,
                income.subtract(expense),
                count);
    }

    public List<CategoryExpenseResponse> getCategoryExpenses(int month, int year) {
        validateMonthYear(month, year);
        Long userId = currentUserService.getCurrentUserId();

        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.plusMonths(1).atDay(1);

        return repository.findCategoryExpenses(userId, TransactionType.EXPENSE, startDate, endDate)
                .stream()
                .map(row -> new CategoryExpenseResponse(
                        (Long) row[0],
                        (String) row[1],
                        (BigDecimal) row[2]))
                .toList();
    }

    public List<RecentTransactionResponse> getRecentTransactions() {
        Long userId = currentUserService.getCurrentUserId();

        return repository.findTop5ByUserIdOrderByDateDescIdDesc(userId)
                .stream()
                .map(this::toRecentResponse)
                .toList();
    }

    private RecentTransactionResponse toRecentResponse(Transaction transaction) {
        return new RecentTransactionResponse(
                transaction.getId(),
                transaction.getTitle(),
                transaction.getAmount(),
                transaction.getCategory().getName(),
                transaction.getType(),
                transaction.getDate());
    }
}