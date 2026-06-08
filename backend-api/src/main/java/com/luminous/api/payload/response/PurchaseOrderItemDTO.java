package com.luminous.api.payload.response;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class PurchaseOrderItemDTO {
    private Long id;
    private Long productVariantId;
    private String productVariantName;
    private Integer quantity;
    private BigDecimal importPrice;
}
