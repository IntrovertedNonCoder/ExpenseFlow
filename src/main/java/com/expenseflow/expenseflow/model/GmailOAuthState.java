package com.expenseflow.expenseflow.model;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "gmail_oauth_states")
public class GmailOAuthState {

    @Id
    @Column(length = 64, nullable = false)
    private String state;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false)
    private LocalDateTime expiry;

    public GmailOAuthState() {
    }

    public GmailOAuthState(String state, Long userId, LocalDateTime expiry) {
        this.state = state;
        this.userId = userId;
        this.expiry = expiry;
    }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public LocalDateTime getExpiry() { return expiry; }
    public void setExpiry(LocalDateTime expiry) { this.expiry = expiry; }
}