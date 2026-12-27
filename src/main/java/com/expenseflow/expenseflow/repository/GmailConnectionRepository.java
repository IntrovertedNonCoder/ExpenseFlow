package com.expenseflow.expenseflow.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.expenseflow.expenseflow.model.GmailConnection;

public interface GmailConnectionRepository extends JpaRepository<GmailConnection, Long> {
    Optional<GmailConnection> findByUserId(Long userId);
}