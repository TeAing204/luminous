package com.luminous.api.payload.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CartItemResponse {
    private Long cartItemId;
    private Long productId;
    private Long variantId;
    private String sku;
    private String productName;
    private String variantName;
    private String imageUrl;
    private BigDecimal price;
    private Integer quantity;
}
