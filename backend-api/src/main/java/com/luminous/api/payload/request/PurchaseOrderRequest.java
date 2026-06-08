package com.luminous.api.payload.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class PurchaseOrderRequest {
    
    @NotNull(message = "Nhà cung cấp không được để trống")
    private Long supplierId;
    
    private String note;
    
    private LocalDateTime expectedDate;
    
    @NotEmpty(message = "Danh sách sản phẩm nhập không được để trống")
    private List<PurchaseOrderItemRequest> items;
}
