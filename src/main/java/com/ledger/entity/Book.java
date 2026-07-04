package com.ledger.entity;

import jakarta.persistence.*;
import java.util.Date;

@Entity
@Table(name = "[book]")
public class Book {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String name;
    private String icon;
    @Column(name = "is_default")
    private Boolean isDefault;
    @Column(name = "user_id", nullable = false)
    private Long userId;
    @Column(name = "created_at")
    private Date createdAt;
    @PrePersist
    protected void onCreate() {
        createdAt = new Date();
        if (isDefault == null) isDefault = false;
    }

    // getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }
    public Boolean getIsDefault() { return isDefault; }
    public void setIsDefault(Boolean isDefault) { this.isDefault = isDefault; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public Date getCreatedAt() { return createdAt; }
    public void setCreatedAt(Date createdAt) { this.createdAt = createdAt; }
}
