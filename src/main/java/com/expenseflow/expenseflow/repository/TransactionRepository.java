package com.expenseflow.expenseflow.repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.expenseflow.expenseflow.model.Transaction;
import com.expenseflow.expenseflow.model.TransactionType;

public interface TransactionRepository extends
        JpaRepository<Transaction, Long>,
        JpaSpecificationExecutor<Transaction> {

    List<Transaction> findAllByUserId(Long userId);

    Optional<Transaction> findByIdAndUserId(Long id, Long userId);

    boolean existsByIdAndUserId(Long id, Long userId);

    void deleteByIdAndUserId(Long id, Long userId);

    boolean existsByCategoryIdAndUserId(Long categoryId, Long userId);

    @Query("""
        SELECT COALESCE(SUM(t.amount), 0)
        FROM Transaction t
        WHERE t.user.id = :userId
        AND t.category.id = :categoryId
        AND t.type = :type
        AND t.date >= :startDate
        AND t.date < :endDate
        """)
    BigDecimal calculateCategorySpending(
            @Param("userId") Long userId,
            @Param("categoryId") Long categoryId,
            @Param("type") TransactionType type,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("""
    SELECT COALESCE(SUM(t.amount), 0)
    FROM Transaction t
    WHERE t.user.id = :userId
      AND t.type = :type
      AND t.date >= :startDate
      AND t.date < :endDate
    """)
    BigDecimal calculateTotalByType(
            @Param("userId") Long userId,
            @Param("type") TransactionType type,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
);

    @Query("""
        SELECT COUNT(t)
        FROM Transaction t
        WHERE t.user.id = :userId
        AND t.date >= :startDate
        AND t.date < :endDate
        """)
    long countMonthlyTransactions(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);
            
    @Query("""
        SELECT t.category.id, t.category.name, SUM(t.amount)
        FROM Transaction t
        WHERE t.user.id = :userId
        AND t.type = :type
        AND t.date >= :startDate
        AND t.date < :endDate
        GROUP BY t.category.id, t.category.name
        ORDER BY SUM(t.amount) DESC
        """)
    List<Object[]> findCategoryExpenses(
            @Param("userId") Long userId,
            @Param("type") TransactionType type,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    List<Transaction> findTop5ByUserIdOrderByDateDescIdDesc(Long userId);

    @Query("""
        SELECT t FROM Transaction t
        WHERE t.user.id = :userId
        AND t.date >= :startDate
        AND t.date < :endDate
        ORDER BY t.date ASC, t.id ASC
        """)
    List<Transaction> findReportTransactions(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);
}