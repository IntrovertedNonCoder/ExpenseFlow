package com.expenseflow.expenseflow.dto;

import java.time.LocalDateTime;

public record GmailStatusResponse(boolean connected, LocalDateTime lastSyncAt) {
}