package com.luminous.api.repository;

import com.luminous.api.model.OrderItem;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    // ── Best sellers (dùng ở trang client) ──
    @Query("SELECT pv.product.productId, SUM(oi.quantity) as totalSold " +
           "FROM OrderItem oi JOIN oi.productVariant pv JOIN oi.order o " +
           "WHERE o.status = com.luminous.api.enums.OrderStatus.COMPLETED " +
           "GROUP BY pv.product.productId " +
           "ORDER BY totalSold DESC")
    List<Object[]> findBestSellingProductIds(Pageable pageable);

    @Query("SELECT pv.product.productId, SUM(oi.quantity) as totalSold " +
           "FROM OrderItem oi JOIN oi.productVariant pv JOIN oi.order o " +
           "WHERE o.status = com.luminous.api.enums.OrderStatus.COMPLETED " +
           "AND pv.product.category.categoryId = :categoryId " +
           "GROUP BY pv.product.productId " +
           "ORDER BY totalSold DESC")
    List<Object[]> findBestSellingProductIdsByCategory(@Param("categoryId") Long categoryId, Pageable pageable);

    // ── Top sản phẩm bán chạy kèm doanh thu (cho dashboard admin) ──
    @Query("SELECT pv.product.productId, pv.product.name, " +
           "SUM(oi.quantity) as totalSold, SUM(oi.quantity * oi.price) as revenue " +
           "FROM OrderItem oi JOIN oi.productVariant pv JOIN oi.order o " +
           "WHERE o.status = com.luminous.api.enums.OrderStatus.COMPLETED " +
           "AND o.createdAt BETWEEN :from AND :to " +
           "GROUP BY pv.product.productId, pv.product.name " +
           "ORDER BY totalSold DESC")
    List<Object[]> findTopSellingProductsInPeriod(@Param("from") LocalDateTime from,
                                                   @Param("to") LocalDateTime to,
                                                   Pageable pageable);
    // ── Top variants bán chạy (cho Variant Analytics) ──
    @Query("SELECT oi.productVariant.variantId, oi.productVariant.sku, " +
           "oi.productVariant.product.name, oi.productVariant.product.productId, " +
           "SUM(oi.quantity) as totalSold, SUM(oi.quantity * oi.price) as revenue, " +
           "oi.productVariant.imageUrl " +
           "FROM OrderItem oi JOIN oi.order o " +
           "WHERE o.status = com.luminous.api.enums.OrderStatus.COMPLETED " +
           "AND o.createdAt BETWEEN :from AND :to " +
           "GROUP BY oi.productVariant.variantId, oi.productVariant.sku, " +
           "oi.productVariant.product.name, oi.productVariant.product.productId, oi.productVariant.imageUrl " +
           "ORDER BY totalSold DESC")
    List<Object[]> findTopSellingVariantsInPeriod(@Param("from") LocalDateTime from,
                                                   @Param("to") LocalDateTime to,
                                                   Pageable pageable);
}

