package com.ledger.repository;

import com.ledger.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Date;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByBookIdAndUserIdOrderByTransactionDateDesc(Long bookId, Long userId);
    List<Transaction> findByBookIdAndUserIdAndTransactionDateBetween(Long bookId, Long userId, Date start, Date end);
}