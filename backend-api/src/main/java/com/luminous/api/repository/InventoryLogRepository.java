package com.luminous.api.repository;

import com.luminous.api.model.InventoryLog;
import com.luminous.api.enums.InventoryReason;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface InventoryLogRepository extends JpaRepository<InventoryLog, Long> {
    
    @Query("SELECT l FROM InventoryLog l " +
           "WHERE (:productId IS NULL OR l.productVariant.product.productId = :productId) " +
           "AND (:reason IS NULL OR l.reason = :reason)")
    Page<InventoryLog> findByFilters(
            @Param("productId") Long productId,
            @Param("reason") InventoryReason reason,
            Pageable pageable);
}
