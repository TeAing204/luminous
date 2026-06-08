package com.luminous.api.payload;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdminOrderListDTO {
    private Long id;
    private String customer;
    private String avatar;
    private String date; // formatted date or LocalDateTime
    private BigDecimal amount;
    private String status; // Order status
    private String paymentMethod;
    private String paymentStatus;
}
