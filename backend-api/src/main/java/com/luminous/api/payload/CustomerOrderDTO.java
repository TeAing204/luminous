package com.luminous.api.payload;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerOrderDTO {
    private Long orderId;
    private String status;
    private String paymentStatus;
    private String paymentMethod;
    private BigDecimal totalAmount;
    private BigDecimal discountAmount;
    private String createdAt;

    // Thông tin vận chuyển
    private String shippingAddress;
    private String shippingMethod;
    private BigDecimal shippingFee;
    private String trackingCode;
    private String shippingUnit;
    private String expectedDeliveryDate;

    // Danh sách sản phẩm
    private List<CustomerOrderItemDTO> items;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CustomerOrderItemDTO {
        private Long productId;
        private String productName;
        private String variantInfo;
        private String imageUrl;
        private BigDecimal price;
        private Integer quantity;
        private BigDecimal subtotal;
    }
}
