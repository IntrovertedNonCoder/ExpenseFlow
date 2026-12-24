package com.expenseflow.expenseflow.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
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

    public List<MonthlyTrendPoint> getMonthlyTrend(int year) {
        if (year < 2020 || year > 2100) {
            throw new InvalidDateRangeException("Year must be between 2020 and 2100");
        }
        Long userId = currentUserService.getCurrentUserId();

        List<MonthlyTrendPoint> points = new ArrayList<>();
        DateTimeFormatter monthFmt = DateTimeFormatter.ofPattern("MMM yyyy");

        for (int month = 1; month <= 12; month++) {
            YearMonth ym = YearMonth.of(year, month);
            LocalDate start = ym.atDay(1);
            LocalDate end = ym.plusMonths(1).atDay(1);

            BigDecimal income = repository.calculateTotalByType(userId, TransactionType.INCOME, start, end);
            BigDecimal expense = repository.calculateTotalByType(userId, TransactionType.EXPENSE, start, end);

            points.add(new MonthlyTrendPoint(
                    month,
                    year,
                    ym.format(monthFmt),
                    income,
                    expense));
        }
        return points;
    }

    public String buildMonthlyReportCsv(int month, int year) {
        validateMonthYear(month, year);
        Long userId = currentUserService.getCurrentUserId();

        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.plusMonths(1).atDay(1);

        List<Transaction> transactions = repository.findReportTransactions(userId, startDate, endDate);
        BigDecimal income = repository.calculateTotalByType(userId, TransactionType.INCOME, startDate, endDate);
        BigDecimal expense = repository.calculateTotalByType(userId, TransactionType.EXPENSE, startDate, endDate);

        StringBuilder sb = new StringBuilder();
        String monthLabel = yearMonth.format(DateTimeFormatter.ofPattern("MMMM yyyy"));
        sb.append("MONTHLY REPORT, " + monthLabel + '\n');
        sb.append("Total Income, " + income + '\n');
        sb.append("Total Expenses, " + expense + '\n');
        sb.append("Balance, " + income.subtract(expense) + '\n' + '\n');

        for (Transaction t : transactions) {
            sb.append(escapeCsvCell(String.valueOf(t.getId()))).append(',');
            sb.append(escapeCsvCell(t.getTitle())).append(',');
            sb.append(t.getType()).append(',');
            sb.append(escapeCsvCell(t.getCategory().getName())).append(',');
            sb.append(t.getAmount()).append(',');
            sb.append(t.getDate()).append('\n');
        }
        return sb.toString();
    }

    private static String escapeCsvCell(String value) {
        if (value == null) {
            return "\"\"";
        }
        String quoted = value.replace("\"", "\"\"");
        return "\"" + quoted + "\"";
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