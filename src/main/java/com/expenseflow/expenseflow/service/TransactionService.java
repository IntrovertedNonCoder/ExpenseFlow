
package com.expenseflow.expenseflow.service;

import java.util.List;

import org.springframework.security.core.userdetails.User;
import org.springframework.stereotype.Service;

import com.expenseflow.expenseflow.dto.TransactionRequest;
import com.expenseflow.expenseflow.dto.TransactionResponse;
import com.expenseflow.expenseflow.exception.ResourceNotFoundException;
import com.expenseflow.expenseflow.model.Transaction;
import com.expenseflow.expenseflow.repository.TransactionRepository;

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
}
