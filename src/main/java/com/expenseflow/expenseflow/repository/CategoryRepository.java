package com.expenseflow.expenseflow.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.expenseflow.expenseflow.model.Category;
import com.expenseflow.expenseflow.model.TransactionType;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    List<Category> findAllByUserId(Long userId);

    Optional<Category> findByIdAndUserId(Long id, Long userId);

    boolean existsByNameAndTypeAndUserId(
            String name,
            TransactionType type,
            Long userId);

    boolean existsByNameAndTypeAndUserIdAndIdNot(
        String name,
        TransactionType type,
        Long userId,
        Long id);
}