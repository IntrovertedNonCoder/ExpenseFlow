package com.expenseflow.expenseflow.repository;

import com.expenseflow.expenseflow.model.Transaction;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Repository
public class TransactionRepository {

    private final ConcurrentHashMap<Long, Transaction> storage = new ConcurrentHashMap<>();

    private final AtomicLong idGenerator = new AtomicLong(0);

    public Transaction save(Transaction transaction) {
        if (transaction.getId() == null) {
            transaction.setId(idGenerator.incrementAndGet());
        }
        storage.put(transaction.getId(), transaction);
        return transaction;
    }

    public List<Transaction> findAll() {
        return List.copyOf(storage.values());
    }

    public Optional<Transaction> findById(Long id) {
        return Optional.ofNullable(storage.get(id));
    }

    public void deleteById(Long id) {
        storage.remove(id);
    }
}
