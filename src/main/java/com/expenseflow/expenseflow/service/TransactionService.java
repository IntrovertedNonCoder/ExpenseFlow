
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
import com.expenseflow.expenseflow.model.Transaction;
import com.expenseflow.expenseflow.model.TransactionType;
import com.expenseflow.expenseflow.repository.TransactionRepository;
import com.expenseflow.expenseflow.repository.TransactionSpecification;



@Service
public class TransactionService {

    private final TransactionRepository repository;
    private final CurrentUserService currentUserService;

    public TransactionService(TransactionRepository repository, CurrentUserService currentUserService) {
        this.repository = repository;
        this.currentUserService = currentUserService;
    }

    private TransactionResponse toResponse(Transaction t) {
        return new TransactionResponse(
            t.getId(),
            t.getTitle(),
            t.getAmount(),
            t.getCategory(),
            t.getType(),
            t.getDate()
        );
    }

    private Transaction toEntity(TransactionRequest request) {
        return new Transaction(
            null,
            request.title(),
            request.amount(),
            request.category(),
            request.type(),
            request.date()
        );
    }

    public TransactionResponse addTransaction(TransactionRequest request) {
        Long userId = currentUserService.getCurrentUserId();
        Transaction transaction = toEntity(request);
        transaction.setUser(new com.expenseflow.expenseflow.model.User());
        transaction.getUser().setId(userId);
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
        Transaction transaction = repository.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
        return toResponse(transaction);
    }

    public TransactionResponse updateTransaction(Long id, TransactionRequest request) {
        Long userId = currentUserService.getCurrentUserId();

        Transaction existingTransaction = repository.findByIdAndUserId(id, userId)
            .orElseThrow(() ->new ResourceNotFoundException("Transaction not found"));

        existingTransaction.setTitle(request.title());
        existingTransaction.setAmount(request.amount());
        existingTransaction.setCategory(request.category());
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
            String category,
            LocalDate startDate,
            LocalDate endDate,
            String keyword) {

                if (page < 0) {
                    throw new IllegalArgumentException("Page cannot be negative");
                }
                if (size < 1 || size > 100) {
                    throw new IllegalArgumentException(
                        "Page size must be between 1 and 100");
                }
                List<String> allowedSortFields = List.of(
                    "id", "title", "amount", "category", "type", "date");

                if (!allowedSortFields.contains(sortBy)) {
                    throw new IllegalArgumentException("Invalid sort field");
                }
                if (!direction.equalsIgnoreCase("asc")
                        && !direction.equalsIgnoreCase("desc")) {
                    throw new IllegalArgumentException("Invalid sort direction");
                }
                if (startDate != null && endDate != null && startDate.isAfter(endDate)) {
                    throw new IllegalArgumentException("Start date cannot be after end date");
                }
                
        Long userId = currentUserService.getCurrentUserId();

        Specification<Transaction> spec =
                TransactionSpecification.hasUserId(userId);

        if (type != null) {
            spec = spec.and((root, query, cb) ->
                    cb.equal(root.get("type"), type));
        }

        if (category != null && !category.isBlank()) {
            spec = spec.and(
                    TransactionSpecification.hasCategory(category));
        }

        if (startDate != null) {
            spec = spec.and(
                    TransactionSpecification.hasDateAfter(startDate));
        }

        if (endDate != null) {
            spec = spec.and(
                    TransactionSpecification.hasDateBefore(endDate));
        }

        if (keyword != null && !keyword.isBlank()) {
            spec = spec.and(
                    TransactionSpecification.titleContains(keyword));
        }

        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return repository.findAll(spec, pageable)
                .map(this::toResponse);
    }
}
