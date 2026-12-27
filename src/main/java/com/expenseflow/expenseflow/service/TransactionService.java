package com.expenseflow.expenseflow.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import com.expenseflow.expenseflow.dto.TransactionRequest;
import com.expenseflow.expenseflow.dto.TransactionResponse;
import com.expenseflow.expenseflow.exception.ResourceNotFoundException;
import com.expenseflow.expenseflow.model.Category;
import com.expenseflow.expenseflow.model.Transaction;
import com.expenseflow.expenseflow.model.TransactionType;
import com.expenseflow.expenseflow.model.User;
import com.expenseflow.expenseflow.repository.CategoryRepository;
import com.expenseflow.expenseflow.repository.TransactionRepository;
import com.expenseflow.expenseflow.repository.TransactionSpecification;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class TransactionService {

    private final TransactionRepository repository;
    private final CurrentUserService currentUserService;
    private final CategoryRepository categoryRepository;

    public TransactionService(TransactionRepository repository, CurrentUserService currentUserService, CategoryRepository categoryRepository) {
        this.repository = repository;
        this.currentUserService = currentUserService;
        this.categoryRepository = categoryRepository;
    }

    private TransactionResponse toResponse(Transaction transaction) {
        return new TransactionResponse(
                transaction.getId(),
                transaction.getTitle(),
                transaction.getAmount(),
                transaction.getCurrency(),
                transaction.getCategory().getId(),
                transaction.getCategory().getName(),
                transaction.getType(),
                transaction.getDate());
    }

    private static String normalizeCurrency(String currency) {
        if (currency == null || currency.isBlank()) {
            return "INR";
        }
        return currency.toUpperCase();
    }

    private Category getOwnedCategory(Long categoryId, Long userId, TransactionType type) {

        Category category = categoryRepository
                .findByIdAndUserId(categoryId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        if (category.getType() != type) {
            throw new IllegalArgumentException("Category type must match transaction type");
        }

        return category;
    }

    public TransactionResponse addTransaction(TransactionRequest request) {
        Long userId = currentUserService.getCurrentUserId();

        Category category = getOwnedCategory(request.categoryId(), userId, request.type());

        Transaction transaction = new Transaction();
        transaction.setTitle(request.title());
        transaction.setAmount(request.amount());
        transaction.setCurrency(normalizeCurrency(request.currency()));
        transaction.setCategory(category);
        transaction.setType(request.type());
        transaction.setDate(request.date());

        User user = new User();
        user.setId(userId);
        transaction.setUser(user);

        return toResponse(repository.save(transaction));
    }

    public TransactionResponse addTransactionForUser(Long userId, TransactionRequest request) {
        Category category = getOwnedCategory(request.categoryId(), userId, request.type());

        Transaction transaction = new Transaction();
        transaction.setTitle(request.title());
        transaction.setAmount(request.amount());
        transaction.setCurrency(normalizeCurrency(request.currency()));
        transaction.setCategory(category);
        transaction.setType(request.type());
        transaction.setDate(request.date());

        User user = new User();
        user.setId(userId);
        transaction.setUser(user);

        return toResponse(repository.save(transaction));
    }

    public List<TransactionResponse> getAllTransactions() {
        Long userId = currentUserService.getCurrentUserId();

        return repository.findAllByUserId(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public TransactionResponse getTransaction(Long id) {
        Long userId = currentUserService.getCurrentUserId();

        Transaction transaction = repository
                .findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        return toResponse(transaction);
    }

    public TransactionResponse updateTransaction(Long id, TransactionRequest request) {

        Long userId = currentUserService.getCurrentUserId();

        Transaction existingTransaction = repository
                .findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        Category category = getOwnedCategory(request.categoryId(), userId, request.type());

        existingTransaction.setTitle(request.title());
        existingTransaction.setAmount(request.amount());
        existingTransaction.setCurrency(normalizeCurrency(request.currency()));
        existingTransaction.setCategory(category);
        existingTransaction.setType(request.type());
        existingTransaction.setDate(request.date());

        return toResponse(repository.save(existingTransaction));
    }

    public void deleteTransaction(Long id) {
        Long userId = currentUserService.getCurrentUserId();

        if (!repository.existsByIdAndUserId(id, userId)) {
            throw new ResourceNotFoundException("Transaction not found");
        }

        repository.deleteByIdAndUserId(id, userId);
    }

    public Page<TransactionResponse> getTransactions(
            int page,
            int size,
            String sortBy,
            String direction,
            TransactionType type,
            Long categoryId,
            LocalDate startDate,
            LocalDate endDate,
            String keyword) {

        if (page < 0) {
            throw new IllegalArgumentException("Page cannot be negative");
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException("Page size must be between 1 and 100");
        }

        List<String> allowedSortFields = List.of("id", "title", "amount", "category.name", "type", "date");

        if (!allowedSortFields.contains(sortBy)) {
            throw new IllegalArgumentException("Invalid sort field");
        }

        if (!direction.equalsIgnoreCase("asc") && !direction.equalsIgnoreCase("desc")) {
            throw new IllegalArgumentException("Invalid sort direction");
        }

        if (startDate != null && endDate != null && startDate.isAfter(endDate)) {
            throw new IllegalArgumentException("Start date cannot be after end date");
        }

        Long userId = currentUserService.getCurrentUserId();

        Specification<Transaction> spec = TransactionSpecification.hasUserId(userId);

        if (type != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("type"), type));
        }

        if (categoryId != null) {
            spec = spec.and(TransactionSpecification.hasCategoryId(categoryId));
        }

        if (startDate != null) {
            spec = spec.and(TransactionSpecification.hasDateAfter(startDate));
        }

        if (endDate != null) {
            spec = spec.and(TransactionSpecification.hasDateBefore(endDate));
        }

        if (keyword != null && !keyword.isBlank()) {
            spec = spec.and(TransactionSpecification.titleContains(keyword));
        }

        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return repository.findAll(spec, pageable).map(this::toResponse);
    }
}
