package com.ledger.controller;
import com.ledger.dto.request.TransactionRequest;
import com.ledger.entity.Transaction;
import com.ledger.service.TransactionService;
import com.ledger.util.UserContext;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
@RestController
@RequestMapping("/api/transactions")
public class TransactionController {
    @Autowired
    private TransactionService transactionService;
    @Autowired
    private UserContext userContext;
    @PostMapping
    public ResponseEntity<?> addTransaction(@RequestBody TransactionRequest request, HttpServletRequest httpReq) {
        Long userId = userContext.getCurrentUserId(httpReq);
        Transaction t = new Transaction();
        t.setType(request.getType());
        t.setAmount(request.getAmount());
        t.setCategory(request.getCategory());
        t.setNote(request.getNote());
        t.setTransactionDate(request.getTransactionDate());
        t.setBookId(request.getBookId());
        t.setUserId(userId);
        Transaction saved = transactionService.addTransaction(t);
        return ResponseEntity.ok(saved);
    }
    @GetMapping("/book/{bookId}")
    public ResponseEntity<?> listByBook(@PathVariable Long bookId, HttpServletRequest httpReq) {
        Long userId = userContext.getCurrentUserId(httpReq);
        List<Transaction> list = transactionService.getTransactionsByBook(bookId, userId);
        return ResponseEntity.ok(list);
    }
    @PutMapping("/{id}")
    public ResponseEntity<?> updateTransaction(@PathVariable Long id, @RequestBody TransactionRequest request, HttpServletRequest httpReq) {
        Long userId = userContext.getCurrentUserId(httpReq);
        Transaction t = new Transaction();
        t.setType(request.getType());
        t.setAmount(request.getAmount());
        t.setCategory(request.getCategory());
        t.setNote(request.getNote());
        t.setTransactionDate(request.getTransactionDate());
        t.setBookId(request.getBookId());
        Transaction updated = transactionService.updateTransaction(id, userId, t);
        return ResponseEntity.ok(updated);
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTransaction(@PathVariable Long id, HttpServletRequest httpReq) {
        Long userId = userContext.getCurrentUserId(httpReq);
        transactionService.deleteTransaction(id, userId);
        return ResponseEntity.ok().build();
    }
}