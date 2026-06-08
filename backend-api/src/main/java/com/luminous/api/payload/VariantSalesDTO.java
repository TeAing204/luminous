package com.luminous.api.payload;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VariantSalesDTO {
    private Long variantId;
    private String sku;
    private String productName;
    private String variantLabel;   // Ví dụ: "Đỏ / Size M" — ghép từ VariantValues
    private Long quantitySold;
    private BigDecimal revenue;
    private String imageUrl;       // Ảnh của variant hoặc ảnh chính của sản phẩm
    private Long productId;
}
