package com.expenseflow.expenseflow.controller;

import java.io.IOException;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.expenseflow.expenseflow.dto.GmailConnectResponse;
import com.expenseflow.expenseflow.dto.GmailStatusResponse;
import com.expenseflow.expenseflow.dto.GmailSyncResponse;
import com.expenseflow.expenseflow.service.GmailService;

import jakarta.servlet.http.HttpServletResponse;

@RestController
public class GmailController {

    private final GmailService gmailService;
    private final String frontendUrl;

    public GmailController(GmailService gmailService,
                           @Value("${frontend.url:http://localhost:5173}") String frontendUrl) {
        this.gmailService = gmailService;
        this.frontendUrl = frontendUrl;
    }

    @GetMapping("/api/gmail/status")
    public GmailStatusResponse status() {
        return gmailService.status(currentUserId());
    }

    @GetMapping("/api/gmail/connect")
    public GmailConnectResponse connect() {
        return gmailService.connect(currentUserId());
    }

    @GetMapping("/api/gmail/callback")
    public void callback(@RequestParam(required = false) String code,
                         @RequestParam(required = false) String state,
                         HttpServletResponse response) throws IOException {
        try {
            gmailService.handleCallback(code, state);
            response.sendRedirect(frontendUrl + "/gmail?status=connected");
        } catch (Exception e) {
            String message = e.getMessage() == null || e.getMessage().isBlank()
                    ? "Gmail connection failed."
                    : e.getMessage();
            response.sendRedirect(frontendUrl + "/gmail?status=error&message="
                    + URLEncoder.encode(message, StandardCharsets.UTF_8));
        }
    }

    @PostMapping("/api/gmail/sync")
    public GmailSyncResponse sync() {
        return gmailService.sync(currentUserId());
    }

    @DeleteMapping("/api/gmail/disconnect")
    public void disconnect() {
        gmailService.disconnect(currentUserId());
    }

    @DeleteMapping("/api/gmail/imports/reset")
    public void resetImports() {
        gmailService.resetImports(currentUserId());
    }

    private Long currentUserId() {
        Jwt jwt = (Jwt) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return jwt.getClaim("userId");
    }
}