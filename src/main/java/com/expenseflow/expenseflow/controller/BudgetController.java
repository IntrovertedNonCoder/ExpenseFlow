
package com.expenseflow.expenseflow.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.expenseflow.expenseflow.dto.BudgetProgressResponse;
import com.expenseflow.expenseflow.dto.BudgetRequest;
import com.expenseflow.expenseflow.dto.BudgetResponse;
import com.expenseflow.expenseflow.service.BudgetService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetService service;

    public BudgetController(BudgetService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<BudgetResponse> createBudget(@Valid @RequestBody BudgetRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createBudget(request));
    }

    @GetMapping
    public List<BudgetResponse> getAllBudgets() {
        return service.getAllBudgets();
    }

    @PutMapping("/{id}")
    public BudgetResponse updateBudget(@PathVariable Long id, @Valid @RequestBody BudgetRequest request) {
        return service.updateBudget(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBudget(@PathVariable Long id) {
        service.deleteBudget(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/progress")
    public List<BudgetProgressResponse> getBudgetProgress() {
        return service.getBudgetProgress();
    }
}
