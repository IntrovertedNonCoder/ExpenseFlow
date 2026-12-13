
package com.expenseflow.expenseflow.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.expenseflow.expenseflow.dto.TransactionRequest;
import com.expenseflow.expenseflow.dto.TransactionResponse;
import com.expenseflow.expenseflow.exception.ResourceNotFoundException;
import com.expenseflow.expenseflow.model.Transaction;
import com.expenseflow.expenseflow.repository.TransactionRepository;

@Service
public class TransactionService {

    private final TransactionRepository repository;

    public TransactionService(TransactionRepository repository) {
        this.repository = repository;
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
        return toResponse(repository.save(toEntity(request)));
    }

    public List<TransactionResponse> getAllTransactions() {
        return repository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public TransactionResponse getTransaction(Long id) {
        Transaction t = repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
        return toResponse(t);
    }

    public TransactionResponse updateTransaction(Long id, TransactionRequest request) {
        Transaction existing = repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
        Transaction updated = toEntity(request);
        updated.setId(existing.getId());
        return toResponse(repository.save(updated));
    }

    public void deleteTransaction(Long id) {
        if (repository.findById(id).isEmpty()) {
            throw new ResourceNotFoundException("Transaction not found");
        }
        repository.deleteById(id);
    }
}
