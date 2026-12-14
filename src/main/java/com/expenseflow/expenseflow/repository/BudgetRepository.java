package com.expenseflow.expenseflow.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.expenseflow.expenseflow.model.Budget;

public interface BudgetRepository extends JpaRepository<Budget, Long> {

    List<Budget> findAllByUserId(Long userId);

    Optional<Budget> findByIdAndUserId(Long id, Long userId);

    boolean existsByCategoryIdAndMonthAndYearAndUserId(
            Long categoryId,
            Integer month,
            Integer year,
            Long userId
    );

    boolean existsByCategoryIdAndMonthAndYearAndUserIdAndIdNot(
            Long categoryId,
            Integer month,
            Integer year,
            Long userId,
            Long id
    );
}
