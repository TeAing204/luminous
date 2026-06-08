package com.luminous.api.payload.response;

import com.luminous.api.enums.PurchaseOrderStatus;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class PurchaseOrderDTO {
    private Long id;
    private SupplierDTO supplier;
    private BigDecimal totalAmount;
    private PurchaseOrderStatus status;
    private String note;
    private LocalDateTime expectedDate;
    private LocalDateTime createdAt;
    private List<PurchaseOrderItemDTO> items;
}
