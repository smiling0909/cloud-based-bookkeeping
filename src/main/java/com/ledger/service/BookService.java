package com.ledger.service;
import com.ledger.entity.Book;
import com.ledger.repository.BookRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
@Service
public class BookService {
    @Autowired
    private BookRepository bookRepository;
    public Book createBook(Book book) {
        return bookRepository.save(book);
    }
    public List<Book> getBooksByUserId(Long userId) {
        return bookRepository.findByUserId(userId);
    }
    public Book updateBook(Long id, Long userId, Book newBook) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("账本不存在"));
        if (!book.getUserId().equals(userId)) {
            throw new RuntimeException("无权修改此账本");
        }
        book.setName(newBook.getName());
        book.setIcon(newBook.getIcon());
        book.setIsDefault(newBook.getIsDefault());
        return bookRepository.save(book);
    }
    public void deleteBook(Long id, Long userId) {
        bookRepository.deleteByIdAndUserId(id, userId);
    }
}
