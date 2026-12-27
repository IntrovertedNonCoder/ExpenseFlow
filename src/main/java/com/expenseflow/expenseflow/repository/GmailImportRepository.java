package com.expenseflow.expenseflow.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.expenseflow.expenseflow.model.GmailImport;

public interface GmailImportRepository extends JpaRepository<GmailImport, Long> {
    boolean existsByUserIdAndMessageId(Long userId, String messageId);
    void deleteByUserId(Long userId);
}