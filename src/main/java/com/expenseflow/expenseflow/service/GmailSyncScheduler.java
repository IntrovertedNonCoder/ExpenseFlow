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
    private final String cron;

    public GmailSyncScheduler(GmailService gmailService,
                              GmailConnectionRepository connectionRepository,
                              @Value("${gmail.auto-sync-enabled:true}") boolean enabled,
                              @Value("${gmail.auto-sync-cron:0 0 * * *}") String cron) {
        this.gmailService = gmailService;
        this.connectionRepository = connectionRepository;
        this.enabled = enabled;
        this.cron = cron;
    }

    @Scheduled(cron = "${gmail.auto-sync-cron:0 0 0 * * *}")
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