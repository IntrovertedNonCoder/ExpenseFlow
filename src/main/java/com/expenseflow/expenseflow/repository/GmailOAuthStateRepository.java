package com.expenseflow.expenseflow.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.expenseflow.expenseflow.model.GmailOAuthState;

public interface GmailOAuthStateRepository extends JpaRepository<GmailOAuthState, String> {
    Optional<GmailOAuthState> findByState(String state);
    void deleteByState(String state);
}