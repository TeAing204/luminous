package com.luminous.api.util;

import com.luminous.api.model.*;
import com.luminous.api.payload.AdminOrderDetailDTO;
import com.luminous.api.payload.AdminOrderItemDTO;
import com.luminous.api.payload.CustomerOrderDTO;

import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Utility class chia sẻ logic build địa chỉ từ Order giữa Admin và Customer service,
 * tránh lặp code mapper giống nhau ở nhiều service.
 */
public class OrderMapperUtil {

    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("MMM dd, yyyy");
    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("hh:mm a");

    private OrderMapperUtil() {
        // Utility class — không khởi tạo
    }

    /**
     * Build chuỗi địa chỉ đầy đủ từ UserAddress, bỏ các phần rỗng.
     */
    public static String buildFullAddress(UserAddress addr) {
        if (addr == null) return "";
        return String.join(", ",
                addr.getAddressLine() != null ? addr.getAddressLine() : "",
                addr.getWard() != null ? addr.getWard() : "",
                addr.getDistrict() != null ? addr.getDistrict() : "",
                addr.getCity() != null ? addr.getCity() : ""
        ).replaceAll(",\\s*,", ",").replaceAll("^,\\s*|,\\s*$", "");
    }

    /**
     * Map Order → CustomerOrderDTO (dùng cho customer-facing API).
     */
    public static CustomerOrderDTO toCustomerDTO(Order order) {
        CustomerOrderDTO.CustomerOrderDTOBuilder builder = CustomerOrderDTO.builder()
                .orderId(order.getOrderId())
                .status(order.getStatus() != null ? order.getStatus().name() : "PENDING")
                .paymentStatus(order.getPaymentStatus() != null ? order.getPaymentStatus().name() : "UNPAID")
                .totalAmount(order.getTotalAmount())
                .discountAmount(order.getDiscountAmount());

        if (order.getCreatedAt() != null) {
            builder.createdAt(order.getCreatedAt().format(DATETIME_FORMATTER));
        }

        if (order.getPayment() != null) {
            builder.paymentMethod(order.getPayment().getMethod().name());
        }

        if (order.getShipping() != null) {
            builder.shippingAddress(buildFullAddress(order.getShipping().getAddress()));
            builder.shippingMethod(order.getShipping().getShippingMethod());
            builder.shippingFee(order.getShipping().getShippingFee());
            builder.trackingCode(order.getShipping().getTrackingCode());
            builder.shippingUnit(order.getShipping().getShippingUnit());
            if (order.getShipping().getExpectedDeliveryDate() != null) {
                builder.expectedDeliveryDate(order.getShipping().getExpectedDeliveryDate().toString());
            }
        }

        if (order.getOrderItems() != null) {
            List<CustomerOrderDTO.CustomerOrderItemDTO> itemDTOs = order.getOrderItems().stream().map(item -> {
                CustomerOrderDTO.CustomerOrderItemDTO.CustomerOrderItemDTOBuilder itemBuilder =
                        CustomerOrderDTO.CustomerOrderItemDTO.builder()
                                .productName(item.getProductName())
                                .price(item.getPrice())
                                .quantity(item.getQuantity())
                                .subtotal(item.getPrice().multiply(new BigDecimal(item.getQuantity())));

                if (item.getProductVariant() != null) {
                    ProductVariant pv = item.getProductVariant();
                    itemBuilder.productId(pv.getProduct().getProductId());
                    itemBuilder.imageUrl(pv.getImageUrl() != null ? pv.getImageUrl() :
                            (pv.getProduct().getImages() != null && !pv.getProduct().getImages().isEmpty()
                                    ? pv.getProduct().getImages().get(0).getImageUrl() : ""));

                    String variantInfo = pv.getVariantValues().stream()
                            .map(VariantValue::getValue)
                            .collect(Collectors.joining(" - "));
                    itemBuilder.variantInfo(variantInfo);
                }

                return itemBuilder.build();
            }).collect(Collectors.toList());

            builder.items(itemDTOs);
        }

        return builder.build();
    }

    /**
     * Map Order → AdminOrderDetailDTO (dùng cho admin API).
     */
    public static AdminOrderDetailDTO toAdminDetailDTO(Order order) {
        AdminOrderDetailDTO dto = new AdminOrderDetailDTO();
        dto.setId(order.getOrderId());
        dto.setStatus(order.getStatus() != null ? order.getStatus().name() : "PENDING");
        if (order.getCreatedAt() != null) {
            dto.setDate(order.getCreatedAt().format(DATE_FORMATTER));
            dto.setTime(order.getCreatedAt().format(TIME_FORMATTER));
        }
        dto.setPaymentStatus(order.getPaymentStatus() != null ? order.getPaymentStatus().name() : "UNPAID");

        if (order.getUser() != null) {
            dto.setCustomerId(order.getUser().getUserId());
            dto.setCustomer(order.getUser().getName());
            dto.setCustomerEmail(order.getUser().getEmail());
            dto.setCustomerPhone(order.getUser().getPhone());
            dto.setAvatar(order.getUser().getAvatarUrl() != null
                    ? order.getUser().getAvatarUrl()
                    : "https://ui-avatars.com/api/?name=" + order.getUser().getName());
        }

        if (order.getShipping() != null) {
            dto.setShippingAddress(buildFullAddress(order.getShipping().getAddress()));
            dto.setShippingMethod(order.getShipping().getShippingMethod());
            dto.setShippingFee(order.getShipping().getShippingFee());
            dto.setTrackingCode(order.getShipping().getTrackingCode());
            dto.setShippingUnit(order.getShipping().getShippingUnit());
            if (order.getShipping().getExpectedDeliveryDate() != null) {
                dto.setExpectedDeliveryDate(order.getShipping().getExpectedDeliveryDate().toString());
            }
        }

        BigDecimal subTotal = BigDecimal.ZERO;
        if (order.getOrderItems() != null && !order.getOrderItems().isEmpty()) {
            List<AdminOrderItemDTO> itemDTOs = order.getOrderItems().stream().map(item -> {
                AdminOrderItemDTO itemDTO = new AdminOrderItemDTO();
                if (item.getProductVariant() != null) {
                    ProductVariant pv = item.getProductVariant();
                    itemDTO.setProductId(pv.getProduct().getProductId());
                    itemDTO.setProductName(pv.getProduct().getName());
                    itemDTO.setVariantInfo("Variant ID: " + pv.getVariantId());
                    itemDTO.setSku(pv.getSku());
                    itemDTO.setImageUrl(pv.getImageUrl() != null ? pv.getImageUrl() : "");
                } else {
                    itemDTO.setProductName(item.getProductName());
                }
                itemDTO.setPrice(item.getPrice());
                itemDTO.setQuantity(item.getQuantity());
                BigDecimal itemSubTotal = item.getPrice().multiply(new BigDecimal(item.getQuantity()));
                itemDTO.setSubtotal(itemSubTotal);
                return itemDTO;
            }).collect(Collectors.toList());

            dto.setItems(itemDTOs);
            subTotal = itemDTOs.stream()
                    .map(AdminOrderItemDTO::getSubtotal)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
        }

        dto.setSubtotal(subTotal);
        dto.setDiscountAmount(order.getDiscountAmount() != null ? order.getDiscountAmount() : BigDecimal.ZERO);
        dto.setTotalAmount(order.getTotalAmount());

        if (order.getPayment() != null) {
            dto.setPaymentMethod(order.getPayment().getMethod().name());
            dto.setTransactionId(order.getPayment().getTransactionId());
        }

        return dto;
    }
}

