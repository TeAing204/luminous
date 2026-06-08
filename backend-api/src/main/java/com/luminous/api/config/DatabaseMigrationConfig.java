package com.luminous.api.config;

import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration
public class DatabaseMigrationConfig {

    private static final Logger logger = LoggerFactory.getLogger(DatabaseMigrationConfig.class);

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @PostConstruct
    public void migrate() {
        try {
            logger.info("Executing database migrations...");
            // Update discount_type column to support FREE_SHIPPING
            jdbcTemplate.execute("ALTER TABLE coupons MODIFY COLUMN discount_type VARCHAR(50)");
            logger.info("Database migration completed successfully.");
        } catch (Exception e) {
            logger.warn("Migration skipped or failed: " + e.getMessage());
        }
    }
}
