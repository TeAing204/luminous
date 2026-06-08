package com.luminous.api.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "audit_logs")
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_email")
    private String userEmail; // Email của người thực hiện thao tác

    @Column(name = "action")
    private String action; // CREATE, UPDATE, DELETE...

    @Column(name = "entity_name")
    private String entityName; // Tên entity bị tác động, VD: Product, Category

    @Column(name = "entity_id")
    private String entityId; // ID của entity (nếu có thể lấy được)

    @Column(name = "details", length = 500)
    private String details; // Mô tả thêm

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
