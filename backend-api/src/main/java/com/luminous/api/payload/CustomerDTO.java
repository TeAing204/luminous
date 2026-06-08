package com.luminous.api.payload;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CustomerDTO {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String avatarUrl;
    private String status;
    private LocalDateTime createdAt;

    // Derived fields
    private Integer totalOrders;
    private BigDecimal totalSpent;
    private Boolean isVip;
}
