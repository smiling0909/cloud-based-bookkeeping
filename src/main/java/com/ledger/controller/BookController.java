package com.ledger.controller;

import com.ledger.entity.Book;
import com.ledger.service.BookService;
import com.ledger.util.UserContext;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
@RestController
@RequestMapping("/api/books")
public class BookController {
    @Autowired
    private BookService bookService;
    @Autowired
    private UserContext userContext;
    // 创建账本
    @PostMapping
    public Map<String, Object> createBook(@RequestBody Map<String, Object> request, HttpServletRequest httpReq) {
        Map<String, Object> result = new HashMap<>();
        try {
            Long userId = userContext.getCurrentUserId(httpReq);
            String name = (String) request.get("name");
            String icon = (String) request.get("icon");
            Boolean isDefault = (Boolean) request.get("isDefault");
            if (isDefault == null) isDefault = false;
            Book book = new Book();
            book.setName(name);
            book.setIcon(icon);
            book.setIsDefault(isDefault);
            book.setUserId(userId);
            Book saved = bookService.createBook(book);
            result.put("success", true);
            result.put("id", saved.getId());
            result.put("name", saved.getName());
            result.put("icon", saved.getIcon());
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    // 查询所有账本
    @GetMapping
    public Map<String, Object> listBooks(HttpServletRequest httpReq) {
        Map<String, Object> result = new HashMap<>();
        try {
            Long userId = userContext.getCurrentUserId(httpReq);
            List<Book> books = bookService.getBooksByUserId(userId);
            result.put("success", true);
            result.put("data", books);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
}