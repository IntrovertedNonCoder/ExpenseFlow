package com.expenseflow.expenseflow.service;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Base64;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.stereotype.Service;

import com.expenseflow.expenseflow.model.TransactionType;
import tools.jackson.databind.JsonNode;

@Service
public class GmailParser {

    private static final tools.jackson.databind.ObjectMapper MAPPER = new tools.jackson.databind.ObjectMapper();

    private static final Pattern CODE_AMOUNT = Pattern.compile(
            "(?i)(\\b(?:inr|usd|eur|gbp|jpy|aed|cad|aud|sgd)\\b|₹|rs\\.?|€|£|¥|\\$)\\s?"
                    + "(\\d{1,3}(?:,\\d{3})*(?:\\.\\d{1,2})?|\\d+(?:\\.\\d{1,2})?)"
    );

    private static final Pattern KEYWORD_AMOUNT = Pattern.compile(
            "(?i)\\b(?:amount|total|charged|debit|paid|price|cost|spent)\\b[^\\d\\n]{0,30}"
                    + "(\\d{1,3}(?:,\\d{3})*(?:\\.\\d{1,2})?)"
    );

    private static final Pattern DATE_PATTERN = Pattern.compile(
            "\\b(\\d{1,2}/\\d{1,2}/\\d{2,4}|\\d{4}-\\d{2}-\\d{2})\\b"
    );

    private static final List<DateTimeFormatter> DATE_FORMATS = List.of(
            DateTimeFormatter.ofPattern("dd/MM/yyyy", Locale.ENGLISH),
            DateTimeFormatter.ofPattern("dd/MM/yy", Locale.ENGLISH),
            DateTimeFormatter.ofPattern("dd-MM-yyyy", Locale.ENGLISH),
            DateTimeFormatter.ofPattern("yyyy-MM-dd", Locale.ENGLISH)
    );

    private static final List<String> INCOME_WORDS = List.of(
            "refund", "cashback", "salary", "payroll", "credited", "credit received",
            "income", "reimbursement", "interest", "received"
    );

    private static final List<String> EXPENSE_WORDS = List.of(
            "debit", "charged", "charge", "paid", "payment", "purchase", "withdrawn", "spent", "billing"
    );

    public record ParsedEmail(
            String title,
            BigDecimal amount,
            String currency,
            TransactionType type,
            LocalDate date,
            String categoryHint
    ) {
    }

    public Optional<ParsedEmail> parse(String json, String fallbackId) {
        try {
            JsonNode root = MAPPER.readTree(json);
            JsonNode payload = root.path("payload");

            String subject = header(payload, "Subject");
            String from = header(payload, "From");
            String dateHeader = header(payload, "Date");
            String body = bodyText(payload);
            String haystack = (subject + "\n" + from + "\n" + body).toLowerCase(Locale.ROOT);

            BigDecimal amount = extractAmount(haystack);
            if (amount == null) {
                return Optional.empty();
            }

            TransactionType type = detectType(haystack);
            if (type == null) {
                return Optional.empty();
            }

            return Optional.of(new ParsedEmail(
                    extractTitle(from, subject),
                    amount,
                    detectCurrency(haystack),
                    type,
                    parseDate(dateHeader, body),
                    detectHint(haystack)
            ));
        } catch (Exception e) {
            return Optional.empty();
        }
    }

    private String header(JsonNode payload, String name) {
        JsonNode headers = payload.path("headers");
        if (!headers.isArray()) {
            return "";
        }
        for (JsonNode header : headers) {
            if (header.path("name").asText("").equalsIgnoreCase(name)) {
                return header.path("value").asText("");
            }
        }
        return "";
    }

    private String bodyText(JsonNode payload) {
        String plain = findPart(payload, "text/plain");
        if (!plain.isBlank()) {
            return plain;
        }
        String html = findPart(payload, "text/html");
        if (!html.isBlank()) {
            return htmlToText(html);
        }
        return payload.path("snippet").asText("");
    }

    private String findPart(JsonNode node, String mime) {
        if (node == null || !node.isObject()) {
            return "";
        }
        if (mime.equals(node.path("mimeType").asText(""))) {
            String data = node.path("body").path("data").asText("");
            if (!data.isEmpty()) {
                try {
                    return decodeBase64Url(data);
                } catch (Exception e) {
                    return "";
                }
            }
        }
        StringBuilder builder = new StringBuilder();
        JsonNode parts = node.get("parts");
        if (parts != null && parts.isArray()) {
            for (JsonNode part : parts) {
                builder.append(findPart(part, mime));
            }
        }
        return builder.toString();
    }

    private String decodeBase64Url(String data) {
        String padded = data + "=".repeat((4 - data.length() % 4) % 4);
        return new String(Base64.getUrlDecoder().decode(padded), StandardCharsets.UTF_8);
    }

    private String htmlToText(String html) {
        String text = html.replaceAll("(?is)<(script|style).*?</\\1>", " ");
        text = text.replaceAll("(?i)<br\\s*/?>", "\n");
        text = text.replaceAll("(?i)</p>|</div>|</tr>|</li>", "\n");
        text = text.replaceAll("(?s)<[^>]+>", " ");
        text = text.replace("&nbsp;", " ")
                .replace("&amp;", "&")
                .replace("&lt;", "<")
                .replace("&gt;", ">")
                .replace("&quot;", "\"")
                .replace("&#39;", "'");
        return text.replaceAll("[ \t]+", " ").replaceAll("\\n\\s*\\n+", "\n");
    }

    private BigDecimal extractAmount(String text) {
        Matcher keyword = KEYWORD_AMOUNT.matcher(text);
        if (keyword.find()) {
            BigDecimal value = parseNumber(keyword.group(1));
            if (value != null && value.compareTo(BigDecimal.ZERO) > 0) {
                return value;
            }
        }
        Matcher code = CODE_AMOUNT.matcher(text);
        if (code.find()) {
            BigDecimal value = parseNumber(code.group(2));
            if (value != null && value.compareTo(BigDecimal.ZERO) > 0) {
                return value;
            }
        }
        return null;
    }

    private BigDecimal parseNumber(String raw) {
        if (raw == null) {
            return null;
        }
        String value = raw.replaceAll("\\s", "");
        boolean comma = value.contains(",");
        boolean dot = value.contains(".");
        if (comma && dot) {
            if (value.lastIndexOf(',') > value.lastIndexOf('.')) {
                value = value.replace(".", "").replace(",", ".");
            } else {
                value = value.replace(",", "");
            }
        } else if (comma) {
            if (value.matches("\\d{1,3}(,\\d{3})+")) {
                value = value.replace(",", "");
            } else {
                value = value.replace(",", ".");
            }
        }
        try {
            return new BigDecimal(value);
        } catch (Exception e) {
            return null;
        }
    }

    private TransactionType detectType(String text) {
        String cleaned = text.replace("credit card", " ");
        if (INCOME_WORDS.stream().anyMatch(cleaned::contains)) {
            return TransactionType.INCOME;
        }
        if (EXPENSE_WORDS.stream().anyMatch(cleaned::contains)) {
            return TransactionType.EXPENSE;
        }
        return null;
    }

    private String detectCurrency(String text) {
        Matcher matcher = Pattern.compile("(?i)\\b(inr|usd|eur|gbp|jpy|aed|cad|aud|sgd)\\b").matcher(text);
        if (matcher.find()) {
            return matcher.group(1).toUpperCase(Locale.ROOT);
        }
        if (text.contains("₹") || text.contains("rs.")) {
            return "INR";
        }
        if (text.contains("€")) {
            return "EUR";
        }
        if (text.contains("£")) {
            return "GBP";
        }
        if (text.contains("¥")) {
            return "JPY";
        }
        if (text.contains("$")) {
            return "USD";
        }
        return "INR";
    }

    private LocalDate parseDate(String header, String body) {
        if (header != null && !header.isBlank()) {
            try {
                return ZonedDateTime.parse(header, DateTimeFormatter.RFC_1123_DATE_TIME).toLocalDate();
            } catch (Exception ignored) {
                // fall through to body date
            }
        }
        Matcher matcher = DATE_PATTERN.matcher(body);
        if (matcher.find()) {
            String raw = matcher.group(1);
            for (DateTimeFormatter formatter : DATE_FORMATS) {
                try {
                    return LocalDate.parse(raw, formatter);
                } catch (Exception ignored) {
                    // try next format
                }
            }
        }
        return LocalDate.now();
    }

    private String extractTitle(String from, String subject) {
        String name = from == null ? "" : from;
        int lessThan = name.indexOf('<');
        if (lessThan >= 0) {
            name = name.substring(0, lessThan);
        }
        name = name.replace("\"", "").trim();
        if (name.isEmpty()) {
            name = subject == null ? "" : subject;
        }
        name = name.replaceAll("\\s+", " ").trim();
        if (name.isEmpty()) {
            name = "Email transaction";
        }
        return name.length() > 50 ? name.substring(0, 50) : name;
    }

    private String detectHint(String text) {
        if (INCOME_WORDS.stream().anyMatch(text::contains)) {
            return "income";
        }
        if (containsAny(text, "restaurant", "cafe", "coffee", "food", "lunch", "dinner")) {
            return "food";
        }
        if (containsAny(text, "supermarket", "grocery", "groceries", "mart")) {
            return "groceries";
        }
        if (containsAny(text, "fuel", "petrol", "diesel", "uber", "ola", "metro", "bus", "cab", "taxi", "transport", "toll")) {
            return "transport";
        }
        if (containsAny(text, "electricity", "water", "internet", "recharge", "mobile", "phone", "utility", "bill")) {
            return "bills";
        }
        if (containsAny(text, "amazon", "flipkart", "mall", "shopping", "order", "purchase")) {
            return "shopping";
        }
        if (containsAny(text, "movie", "netflix", "spotify", "game", "concert")) {
            return "entertainment";
        }
        if (containsAny(text, "hospital", "pharmacy", "medical", "clinic", "medicine")) {
            return "health";
        }
        if (containsAny(text, "rent", "landlord")) {
            return "rent";
        }
        return "other";
    }

    private boolean containsAny(String text, String... values) {
        for (String value : values) {
            if (text.contains(value)) {
                return true;
            }
        }
        return false;
    }
}