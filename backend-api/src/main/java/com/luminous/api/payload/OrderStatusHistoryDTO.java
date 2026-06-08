package com.luminous.api.payload;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderStatusHistoryDTO {
    private String status;          // Tên status (từ field action hoặc details)
    private String statusLabel;     // Label tiếng Việt dễ đọc
    private String description;     // Mô tả chi tiết (VD: "PENDING → PROCESSING")
    private LocalDateTime changedAt;
    private String changedBy;       // Email người thực hiện
}
