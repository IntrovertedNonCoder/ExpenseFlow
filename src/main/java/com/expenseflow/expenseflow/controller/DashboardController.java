package com.expenseflow.expenseflow.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.expenseflow.expenseflow.dto.*;
import com.expenseflow.expenseflow.service.DashboardService;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService service;

    public DashboardController(DashboardService service) {
        this.service = service;
    }

    @GetMapping("/summary")
    public DashboardSummaryResponse getSummary(
            @RequestParam(defaultValue = "12") int month,
            @RequestParam(defaultValue = "2026") int year) {
        return service.getSummary(month, year);
    }

    @GetMapping("/category-expenses")
    public List<CategoryExpenseResponse> getCategoryExpenses(
            @RequestParam(defaultValue = "12") int month,
            @RequestParam(defaultValue = "2026") int year) {
        return service.getCategoryExpenses(month, year);
    }

    @GetMapping("/recent-transactions")
    public List<RecentTransactionResponse> getRecentTransactions() {
        return service.getRecentTransactions();
    }
}