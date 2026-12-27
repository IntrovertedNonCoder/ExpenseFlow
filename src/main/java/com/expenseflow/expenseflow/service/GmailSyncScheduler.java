package com.expenseflow.expenseflow.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.expenseflow.expenseflow.model.GmailConnection;
import com.expenseflow.expenseflow.repository.GmailConnectionRepository;

@Component
public class GmailSyncScheduler {

    private static final Logger log = LoggerFactory.getLogger(GmailSyncScheduler.class);

    private final GmailService gmailService;
    private final GmailConnectionRepository connectionRepository;
    private final boolean enabled;

    public GmailSyncScheduler(GmailService gmailService,
                             GmailConnectionRepository connectionRepository,
                             @Value("${gmail.auto-sync-enabled:true}") boolean enabled) {
        this.gmailService = gmailService;
        this.connectionRepository = connectionRepository;
        this.enabled = enabled;
    }

    @Scheduled(fixedDelayString = "${gmail.auto-sync-interval-ms:21600000}")
    public void syncAll() {
        if (!enabled) {
            return;
        }
        for (GmailConnection connection : connectionRepository.findAll()) {
            try {
                gmailService.sync(connection.getUserId());
            } catch (Exception e) {
                log.warn("Gmail auto-sync failed for user {}: {}", connection.getUserId(), e.getMessage());
            }
        }
    }
}