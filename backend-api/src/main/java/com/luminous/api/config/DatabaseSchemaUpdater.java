package com.luminous.api.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class DatabaseSchemaUpdater {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @EventListener(ApplicationReadyEvent.class)
    public void updateDatabaseSchema() {
        try {
            // Cập nhật kiểu dữ liệu cột status thành VARCHAR(20) để chứa được 'OUT_OF_STOCK'
            jdbcTemplate.execute("ALTER TABLE products MODIFY status VARCHAR(20)");
            System.out.println("========== Database schema for 'products.status' updated to VARCHAR(20) ==========");
        } catch (Exception e) {
            System.out.println("========== Database schema update failed (might be already updated): " + e.getMessage() + " ==========");
        }
    }
}
