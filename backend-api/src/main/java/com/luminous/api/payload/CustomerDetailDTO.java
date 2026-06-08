package com.luminous.api.payload;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CustomerDetailDTO {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String avatarUrl;
    private String status;
    private LocalDateTime createdAt;
    
    // Configurable info
    private String adminNotes;

    // Derived fields
    private Integer totalOrders;
    private BigDecimal totalSpent;
    private BigDecimal avgOrderValue;
    private Boolean isVip;
    private Integer rewardPoints;

    // Ordered relationships
    private List<AdminOrderListDTO> recentOrders;
}
