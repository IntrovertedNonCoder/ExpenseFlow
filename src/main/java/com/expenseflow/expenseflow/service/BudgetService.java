
package com.expenseflow.expenseflow.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.expenseflow.expenseflow.dto.BudgetProgressResponse;
import com.expenseflow.expenseflow.dto.BudgetRequest;
import com.expenseflow.expenseflow.dto.BudgetResponse;
import com.expenseflow.expenseflow.exception.BudgetAlreadyExistsException;
import com.expenseflow.expenseflow.exception.ResourceNotFoundException;
import com.expenseflow.expenseflow.model.Budget;
import com.expenseflow.expenseflow.model.Category;
import com.expenseflow.expenseflow.model.TransactionType;
import com.expenseflow.expenseflow.model.User;
import com.expenseflow.expenseflow.repository.BudgetRepository;
import com.expenseflow.expenseflow.repository.CategoryRepository;
import com.expenseflow.expenseflow.repository.TransactionRepository;

@Service
@Transactional
public class BudgetService {

    private final BudgetRepository repository;
    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;
    private final CurrentUserService currentUserService;

    public BudgetService(
            BudgetRepository repository,
            CategoryRepository categoryRepository,
            TransactionRepository transactionRepository,
            CurrentUserService currentUserService) {

        this.repository = repository;
        this.categoryRepository = categoryRepository;
        this.transactionRepository = transactionRepository;
        this.currentUserService = currentUserService;
    }

    private BudgetResponse toResponse(Budget budget) {
        return new BudgetResponse(
                budget.getId(),
                budget.getAmount(),
                budget.getCategory().getId(),
                budget.getCategory().getName(),
                budget.getMonth(),
                budget.getYear()
        );
    }

    public BudgetResponse createBudget(BudgetRequest request) {

        Long userId = currentUserService.getCurrentUserId();

        Category category = categoryRepository
                .findByIdAndUserId(request.categoryId(), userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Category not found"));

        if (category.getType() != TransactionType.EXPENSE) {
            throw new IllegalArgumentException(
                    "Budgets can only be created for expense categories");
        }

        if (repository.existsByCategoryIdAndMonthAndYearAndUserId(
                request.categoryId(),
                request.month(),
                request.year(),
                userId)) {
            throw new BudgetAlreadyExistsException(
                    "A budget already exists for this category and month");
        }

        Budget budget = new Budget();
        budget.setAmount(request.amount());
        budget.setMonth(request.month());
        budget.setYear(request.year());
        budget.setCategory(category);

        User user = new User();
        user.setId(userId);
        budget.setUser(user);

        return toResponse(repository.save(budget));
    }

    public List<BudgetResponse> getAllBudgets() {

        Long userId = currentUserService.getCurrentUserId();

        return repository.findAllByUserId(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public BudgetResponse updateBudget(Long id, BudgetRequest request) {

        Long userId = currentUserService.getCurrentUserId();

        Budget budget = repository.findByIdAndUserId(id, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Budget not found"));

        Category category = categoryRepository
                .findByIdAndUserId(request.categoryId(), userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Category not found"));

        if (category.getType() != TransactionType.EXPENSE) {
            throw new IllegalArgumentException(
                    "Budgets can only be created for expense categories");
        }

        if (repository.existsByCategoryIdAndMonthAndYearAndUserIdAndIdNot(
                request.categoryId(),
                request.month(),
                request.year(),
                userId,
                id)) {
            throw new BudgetAlreadyExistsException(
                    "A budget already exists for this category and month");
        }

        budget.setAmount(request.amount());
        budget.setCategory(category);
        budget.setMonth(request.month());
        budget.setYear(request.year());

        return toResponse(repository.save(budget));
    }

    public List<BudgetProgressResponse> getBudgetProgress() {

        Long userId = currentUserService.getCurrentUserId();

        return repository.findAllByUserId(userId)
                .stream()
                .map(budget -> {

                    YearMonth yearMonth = YearMonth.of(
                            budget.getYear(),
                            budget.getMonth()
                    );

                    LocalDate startDate = yearMonth.atDay(1);
                    LocalDate endDate = yearMonth.plusMonths(1).atDay(1);

                    BigDecimal spent =
                            transactionRepository.calculateCategorySpending(
                                    userId,
                                    budget.getCategory().getId(),
                                    TransactionType.EXPENSE,
                                    startDate,
                                    endDate
                            );

                    BigDecimal remaining =
                            budget.getAmount().subtract(spent);

                    BigDecimal percentage = spent
                            .multiply(BigDecimal.valueOf(100))
                            .divide(
                                    budget.getAmount(),
                                    2,
                                    RoundingMode.HALF_UP
                            );

                    String status;

                    if (percentage.compareTo(BigDecimal.valueOf(100)) > 0) {
                        status = "EXCEEDED";
                    } else if (percentage.compareTo(BigDecimal.valueOf(80)) >= 0) {
                        status = "WARNING";
                    } else {
                        status = "ON_TRACK";
                    }

                    return new BudgetProgressResponse(
                            budget.getId(),
                            budget.getCategory().getName(),
                            budget.getAmount(),
                            spent,
                            remaining,
                            percentage,
                            status
                    );
                })
                .toList();
    }

    public void deleteBudget(Long id) {

        Long userId = currentUserService.getCurrentUserId();

        Budget budget = repository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found"));

        repository.delete(budget);
    }
}
