package com.luminous.api.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "order_items")
public class OrderItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "order_item_id")
    private Long orderItemId;

    @Column(name = "product_name", nullable = false)
    private String productName; // Snapshot: tên SP tại thời điểm mua

    @Column(name = "price", precision = 12, scale = 2, nullable = false)
    private BigDecimal price; // Snapshot: giá tại thời điểm mua

    @Column(name = "quantity", nullable = false)
    private Integer quantity;

    // === Relationships ===

    @ManyToOne
    @JoinColumn(name = "order_id")
    private Order order;

    @ManyToOne
    @JoinColumn(name = "product_variant_id")
    private ProductVariant productVariant;
}
