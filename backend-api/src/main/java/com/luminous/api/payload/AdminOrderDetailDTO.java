package com.luminous.api.payload;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdminOrderDetailDTO {
    private Long id;
    private String status;
    private String date; // Formatted date
    private String time; // Formatted time
    private String paymentStatus;
    
    // Customer Info
    private Long customerId;
    private String customer;
    private String customerEmail;
    private String customerPhone;
    private String avatar;
    
    // Shipping Info
    private String shippingAddress;
    private String shippingMethod;
    private String trackingCode;
    private String shippingUnit;
    private String expectedDeliveryDate;
    
    // Summary
    private BigDecimal subtotal;
    private BigDecimal shippingFee;
    private BigDecimal discountAmount;
    private BigDecimal totalAmount;
    
    // Payment Config
    private String paymentMethod; // VNPay, ZaloPay, Bank Transfer, COD
    private String transactionId;
    
    // Items
    private List<AdminOrderItemDTO> items = new ArrayList<>();
}
