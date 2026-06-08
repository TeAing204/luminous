package com.luminous.api.payload.response;

import com.luminous.api.enums.InventoryReason;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class InventoryLogDTO {
    private Long logId;
    private Integer changeQuantity;
    private InventoryReason reason;
    private String referenceId;
    private LocalDateTime createdAt;
    
    // Product Info
    private Long productId;
    private String productName;
    private Long variantId;
    private String sku;
}
