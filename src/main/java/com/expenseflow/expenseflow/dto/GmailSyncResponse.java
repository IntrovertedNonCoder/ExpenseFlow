package com.expenseflow.expenseflow.dto;

public record GmailSyncResponse(
        int scanned,
        int added,
        int skipped,
        int duplicates,
        int errors
) {
}