package com.expenseflow.expenseflow.service;

import java.io.IOException;
import java.math.BigDecimal;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.expenseflow.expenseflow.dto.GmailConnectResponse;
import com.expenseflow.expenseflow.dto.GmailStatusResponse;
import com.expenseflow.expenseflow.dto.GmailSyncResponse;
import com.expenseflow.expenseflow.dto.TransactionRequest;
import com.expenseflow.expenseflow.exception.GmailNotConfiguredException;
import com.expenseflow.expenseflow.model.Category;
import com.expenseflow.expenseflow.model.GmailConnection;
import com.expenseflow.expenseflow.model.GmailImport;
import com.expenseflow.expenseflow.model.GmailOAuthState;
import com.expenseflow.expenseflow.model.TransactionType;
import com.expenseflow.expenseflow.model.User;
import com.expenseflow.expenseflow.repository.CategoryRepository;
import com.expenseflow.expenseflow.repository.GmailConnectionRepository;
import com.expenseflow.expenseflow.repository.GmailImportRepository;
import com.expenseflow.expenseflow.repository.GmailOAuthStateRepository;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Service
public class GmailService {

    private static final Logger log = LoggerFactory.getLogger(GmailService.class);
    private static final String TOKEN_URL = "https://oauth2.googleapis.com/token";
    private static final String REVOKE_URL = "https://oauth2.googleapis.com/revoke";
    private static final String GMAIL_BASE = "https://gmail.googleapis.com/gmail/v1/users/me";

    private final GmailConnectionRepository connectionRepository;
    private final GmailOAuthStateRepository stateRepository;
    private final GmailImportRepository importRepository;
    private final CategoryRepository categoryRepository;
    private final TransactionService transactionService;
    private final GmailParser parser;
    private final TokenEncryptionService encryption;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final String clientId;
    private final String clientSecret;
    private final String redirectUri;
    private final String syncQuery;
    private final int maxResults;

    public GmailService(
            GmailConnectionRepository connectionRepository,
            GmailOAuthStateRepository stateRepository,
            GmailImportRepository importRepository,
            CategoryRepository categoryRepository,
            TransactionService transactionService,
            GmailParser parser,
            TokenEncryptionService encryption,
            ObjectMapper objectMapper,
            @Value("${gmail.client-id:}") String clientId,
            @Value("${gmail.client-secret:}") String clientSecret,
            @Value("${gmail.redirect-uri:}") String redirectUri,
            @Value("${gmail.sync.query:newer_than:7d}") String syncQuery,
            @Value("${gmail.max-results:20}") int maxResults) {
        this.connectionRepository = connectionRepository;
        this.stateRepository = stateRepository;
        this.importRepository = importRepository;
        this.categoryRepository = categoryRepository;
        this.transactionService = transactionService;
        this.parser = parser;
        this.encryption = encryption;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newHttpClient();
        this.clientId = clientId;
        this.clientSecret = clientSecret;
        this.redirectUri = redirectUri;
        this.syncQuery = syncQuery;
        this.maxResults = maxResults;
    }

    public GmailConnectResponse connect(Long userId) {
        ensureConfigured();
        String state = UUID.randomUUID().toString();
        stateRepository.save(new GmailOAuthState(state, userId, LocalDateTime.now().plusMinutes(10)));
        String url = "https://accounts.google.com/o/oauth2/v2/auth"
                + "?client_id=" + encode(clientId)
                + "&redirect_uri=" + encode(redirectUri)
                + "&response_type=code"
                + "&scope=" + encode("https://www.googleapis.com/auth/gmail.readonly")
                + "&access_type=offline"
                + "&prompt=consent"
                + "&state=" + encode(state);
        return new GmailConnectResponse(url);
    }

    public void handleCallback(String code, String state) {
        if (code == null || code.isBlank()) {
            throw new IllegalArgumentException("Missing authorization code.");
        }
        if (state == null || state.isBlank()) {
            throw new IllegalArgumentException("Missing OAuth state.");
        }
        GmailOAuthState oauthState = stateRepository.findByState(state)
                .orElseThrow(() -> new IllegalArgumentException("Invalid OAuth state."));
        if (oauthState.getExpiry().isBefore(LocalDateTime.now())) {
            stateRepository.deleteByState(state);
            throw new IllegalArgumentException("OAuth state expired.");
        }

        TokenResponse tokens = exchangeCode(code);
        GmailConnection connection = connectionRepository.findByUserId(oauthState.getUserId())
                .orElseGet(() -> {
                    GmailConnection created = new GmailConnection();
                    created.setUserId(oauthState.getUserId());
                    return created;
                });

        if (tokens.refreshToken() != null && !tokens.refreshToken().isBlank()) {
            connection.setRefreshToken(encryption.encrypt(tokens.refreshToken()));
        } else if (connection.getRefreshToken() == null || connection.getRefreshToken().isBlank()) {
            throw new IllegalArgumentException("Google did not return a refresh token. Please reconnect.");
        }

        connectionRepository.save(connection);
        stateRepository.deleteByState(state);
    }

    public GmailStatusResponse status(Long userId) {
        return connectionRepository.findByUserId(userId)
                .map(connection -> new GmailStatusResponse(true, connection.getLastSyncAt()))
                .orElseGet(() -> new GmailStatusResponse(false, null));
    }

    public GmailSyncResponse sync(Long userId) {
        GmailConnection connection = connectionRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Gmail is not connected."));

        String accessToken = getAccessToken(connection);
        List<String> ids = fetchMessageIds(accessToken, syncQuery, maxResults);

        int added = 0;
        int skipped = 0;
        int duplicates = 0;
        int errors = 0;

        for (String id : ids) {
            try {
                if (importRepository.existsByUserIdAndMessageId(userId, id)) {
                    duplicates++;
                    continue;
                }
                JsonNode message = objectMapper.readTree(fetchMessage(accessToken, id));
                Optional<GmailParser.ParsedEmail> parsed = parser.parse(message.toString(), id);
                GmailParser.ParsedEmail email;
                if (parsed.isEmpty()) {
                    email = new GmailParser.ParsedEmail(
                            "Email transaction",
                            new BigDecimal("0.01"),
                            "INR",
                            TransactionType.EXPENSE,
                            LocalDate.now(),
                            "other"
                    );
                } else {
                    email = parsed.get();
                    if (email.amount() == null) {
                        email = new GmailParser.ParsedEmail(
                                email.title(),
                                new BigDecimal("0.01"),
                                email.currency() == null ? "INR" : email.currency(),
                                email.type() == null ? TransactionType.EXPENSE : email.type(),
                                email.date() == null ? LocalDate.now() : email.date(),
                                email.categoryHint()
                        );
                    }
                }
                Category category = ensureCategory(userId, email.categoryHint(), email.type());
                transactionService.addTransactionForUser(userId, new TransactionRequest(
                        email.title(),
                        email.amount(),
                        category.getId(),
                        email.type(),
                        email.date(),
                        email.currency()
                ));
                importRepository.save(new GmailImport(userId, id, LocalDateTime.now()));
                added++;
            } catch (Exception e) {
                log.warn("Failed to import Gmail message {} for user {}: {}", id, userId, e.getMessage());
                errors++;
            }
        }

        connection.setLastSyncAt(LocalDateTime.now());
        connectionRepository.save(connection);
        return new GmailSyncResponse(ids.size(), added, skipped, duplicates, errors);
    }

    public void disconnect(Long userId) {
        GmailConnection connection = connectionRepository.findByUserId(userId).orElse(null);
        if (connection == null) {
            return;
        }
        try {
            revoke(encryption.decrypt(connection.getRefreshToken()));
        } catch (Exception e) {
            log.warn("Failed to revoke Gmail token: {}", e.getMessage());
        }
        importRepository.deleteByUserId(userId);
        connectionRepository.delete(connection);
    }

    private void ensureConfigured() {
        if (clientId.isBlank() || clientSecret.isBlank() || redirectUri.isBlank()) {
            throw new GmailNotConfiguredException(
                    "Gmail is not configured. Set GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET and GMAIL_REDIRECT_URI.");
        }
    }

    private String getAccessToken(GmailConnection connection) {
        String refreshToken = encryption.decrypt(connection.getRefreshToken());
        return refresh(refreshToken).accessToken();
    }

    private TokenResponse exchangeCode(String code) {
        String form = form(
                "code", code,
                "client_id", clientId,
                "client_secret", clientSecret,
                "redirect_uri", redirectUri,
                "grant_type", "authorization_code"
        );
        return parseTokenResponse(sendForm(TOKEN_URL, form));
    }

    private TokenResponse refresh(String refreshToken) {
        String form = form(
                "grant_type", "refresh_token",
                "refresh_token", refreshToken,
                "client_id", clientId,
                "client_secret", clientSecret
        );
        try {
            return parseTokenResponse(sendForm(TOKEN_URL, form));
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Gmail connection expired. Please reconnect.", e);
        }
    }

    private TokenResponse parseTokenResponse(String json) {
        try {
            JsonNode root = objectMapper.readTree(json);
            String accessToken = root.path("access_token").asText(null);
            String refreshToken = root.hasNonNull("refresh_token") ? root.path("refresh_token").asText() : null;
            if (accessToken == null || accessToken.isBlank()) {
                throw new IllegalArgumentException("Could not obtain an access token from Google.");
            }
            return new TokenResponse(accessToken, refreshToken);
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid token response from Google.", e);
        }
    }

    private List<String> fetchMessageIds(String accessToken, String query, int max) {
        List<String> ids = new ArrayList<>();
        String pageToken = null;
        int fetched = 0;
        int pageSize = 100;
        do {
            int page = Math.min(pageSize, max - fetched);
            String url = GMAIL_BASE + "/messages?q=" + encode(query)
                    + "&maxResults=" + page
                    + (pageToken == null ? "" : "&pageToken=" + encode(pageToken));
            try {
                JsonNode root = objectMapper.readTree(sendGet(url, accessToken));
                JsonNode messages = root.path("messages");
                if (messages.isArray()) {
                    for (JsonNode message : messages) {
                        ids.add(message.path("id").asText());
                    }
                }
                fetched += messages.size();
                pageToken = root.path("nextPageToken").asText(null);
            } catch (Exception e) {
                throw new IllegalArgumentException("Could not list Gmail messages.", e);
            }
        } while (pageToken != null && fetched < max);
        return ids;
    }

    private String fetchMessage(String accessToken, String id) {
        return sendGet(GMAIL_BASE + "/messages/" + id + "?format=full", accessToken);
    }

    private Category ensureCategory(Long userId, String hint, TransactionType type) {
        List<Category> categories = categoryRepository.findAllByUserId(userId);
        String defaultName = type == TransactionType.INCOME ? "Email Income" : "Email Import";
        String preferred = switch (hint == null ? "other" : hint) {
            case "food" -> "Food";
            case "groceries" -> "Groceries";
            case "transport" -> "Transport";
            case "bills" -> "Bills";
            case "shopping" -> "Shopping";
            case "entertainment" -> "Entertainment";
            case "health" -> "Health";
            case "rent" -> "Rent";
            case "income" -> "Income";
            default -> defaultName;
        };
        String key = "other".equals(hint) ? "email" : hint;

        for (Category category : categories) {
            if (category.getType() != type) {
                continue;
            }
            String name = category.getName() == null ? "" : category.getName().toLowerCase(Locale.ROOT);
            if (name.equals(preferred.toLowerCase(Locale.ROOT)) || name.contains(key)) {
                return category;
            }
        }
        for (Category category : categories) {
            if (category.getType() == type && defaultName.equalsIgnoreCase(category.getName())) {
                return category;
            }
        }

        Category category = new Category();
        category.setName(preferred);
        category.setType(type);
        User user = new User();
        user.setId(userId);
        category.setUser(user);
        return categoryRepository.save(category);
    }

    private void revoke(String token) {
        HttpRequest request = HttpRequest.newBuilder(URI.create(REVOKE_URL))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(form("token", token)))
                .build();
        try {
            httpClient.send(request, HttpResponse.BodyHandlers.discarding());
        } catch (IOException e) {
            throw new IllegalStateException("Failed to revoke token.", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrupted while revoking token.", e);
        }
    }

    private String sendForm(String url, String form) {
        HttpRequest request = HttpRequest.newBuilder(URI.create(url))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(form))
                .build();
        return send(request);
    }

    private String sendGet(String url, String accessToken) {
        HttpRequest request = HttpRequest.newBuilder(URI.create(url))
                .header("Authorization", "Bearer " + accessToken)
                .GET()
                .build();
        return send(request);
    }

    private String send(HttpRequest request) {
        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() / 100 != 2) {
                throw new IllegalArgumentException("Google request failed with status " + response.statusCode() + ".");
            }
            return response.body();
        } catch (IOException e) {
            throw new IllegalStateException("Network error while contacting Google.", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrupted while contacting Google.", e);
        }
    }

    private String form(String... pairs) {
        StringBuilder builder = new StringBuilder();
        for (int i = 0; i < pairs.length; i += 2) {
            if (i > 0) {
                builder.append('&');
            }
            builder.append(encode(pairs[i]))
                    .append('=')
                    .append(encode(pairs[i + 1]));
        }
        return builder.toString();
    }

    private String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    private record TokenResponse(String accessToken, String refreshToken) {
    }
}