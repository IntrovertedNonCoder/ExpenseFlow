package com.expenseflow.expenseflow.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.expenseflow.expenseflow.model.Transaction;

public interface TransactionRepository
        extends JpaRepository<Transaction, Long> {

}
