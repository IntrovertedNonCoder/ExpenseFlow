package com.expenseflow.expenseflow.exception;

public class GmailNotConfiguredException extends RuntimeException {
    public GmailNotConfiguredException(String message) {
        super(message);
    }
}