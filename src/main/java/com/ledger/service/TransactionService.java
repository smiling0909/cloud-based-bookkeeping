package com.ledger.service;
import com.ledger.entity.Transaction;
import com.ledger.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.Date;
import java.util.List;
@Service
public class TransactionService {
    @Autowired
    private TransactionRepository transactionRepository;
    public Transaction addTransaction(Transaction transaction) {
        return transactionRepository.save(transaction);
    }
    public List<Transaction> getTransactionsByBook(Long bookId, Long userId) {
        return transactionRepository.findByBookIdAndUserIdOrderByTransactionDateDesc(bookId, userId);
    }
    public List<Transaction> getTransactionsBetweenDates(Long bookId, Long userId, Date start, Date end) {
        return transactionRepository.findByBookIdAndUserIdAndTransactionDateBetween(bookId, userId, start, end);
    }
    public Transaction updateTransaction(Long id, Long userId, Transaction newTransaction) {
        Transaction old = transactionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("记录不存在"));
        if (!old.getUserId().equals(userId)) {
            throw new RuntimeException("无权修改");
        }
        old.setType(newTransaction.getType());
        old.setAmount(newTransaction.getAmount());
        old.setCategory(newTransaction.getCategory());
        old.setNote(newTransaction.getNote());
        old.setTransactionDate(newTransaction.getTransactionDate());
        old.setBookId(newTransaction.getBookId());
        return transactionRepository.save(old);
    }
    public void deleteTransaction(Long id, Long userId) {
        Transaction t = transactionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("记录不存在"));
        if (!t.getUserId().equals(userId)) {
            throw new RuntimeException("无权删除");
        }
        transactionRepository.deleteById(id);
    }
}
