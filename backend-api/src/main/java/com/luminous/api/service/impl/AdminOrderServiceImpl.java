package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;
import com.luminous.api.util.OrderMapperUtil;
import com.luminous.api.enums.NotificationType;
import com.luminous.api.enums.OrderStatus;
import com.luminous.api.enums.PaymentMethod;
import com.luminous.api.enums.PaymentTransactionStatus;
import com.luminous.api.enums.PaymentStatus;
import com.luminous.api.exception.APIException;
import com.luminous.api.exception.ResourceNotFoundException;
import com.luminous.api.model.Order;
import com.luminous.api.payload.AdminOrderDetailDTO;
import com.luminous.api.payload.AdminOrderListDTO;
import com.luminous.api.payload.NotificationDTO;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.repository.OrderRepository;
import com.luminous.api.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminOrderServiceImpl implements AdminOrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private com.luminous.api.repository.AuditLogRepository auditLogRepository;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("MMM dd, yyyy");

    @Override
    public PagedResponse<AdminOrderListDTO> getAllOrders(String statusFilter, int pageNumber, int pageSize, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(pageNumber, pageSize, sort);

        Page<Order> orderPage;
        if (statusFilter != null && !statusFilter.isEmpty() && !statusFilter.equalsIgnoreCase("All Orders")) {
            try {
                OrderStatus orderStatus = OrderStatus.valueOf(statusFilter.toUpperCase());
                orderPage = orderRepository.findByStatus(orderStatus, pageable); // Re-triggering IDE check
            } catch (IllegalArgumentException e) {
                orderPage = orderRepository.findAll(pageable);
            }
        } else {
            orderPage = orderRepository.findAll(pageable);
        }

        List<AdminOrderListDTO> content = orderPage.getContent().stream().map(order -> {
            AdminOrderListDTO dto = new AdminOrderListDTO();
            dto.setId(order.getOrderId());
            dto.setCustomer(order.getUser() != null ? order.getUser().getName() : "Unknown");
            dto.setAvatar(order.getUser() != null && order.getUser().getAvatarUrl() != null
                    ? order.getUser().getAvatarUrl()
                    : "https://ui-avatars.com/api/?name=" + java.net.URLEncoder.encode(
                            order.getUser() != null ? order.getUser().getName() : "U",
                            java.nio.charset.StandardCharsets.UTF_8));
            if (order.getCreatedAt() != null) {
                dto.setDate(order.getCreatedAt().format(DATE_FORMATTER));
            }
            dto.setAmount(order.getTotalAmount() != null ? order.getTotalAmount() : BigDecimal.ZERO);
            dto.setStatus(order.getStatus() != null ? order.getStatus().name() : "PENDING");

            if (order.getPayment() != null) {
                dto.setPaymentMethod(order.getPayment().getMethod().name());
            } else {
                dto.setPaymentMethod("UNKNOWN");
            }

            dto.setPaymentStatus(order.getPaymentStatus() != null ? order.getPaymentStatus().name() : "UNPAID");
            return dto;
        }).collect(Collectors.toList());

        PagedResponse<AdminOrderListDTO> response = new PagedResponse<>();
        response.setContent(content);
        response.setPageNumber(orderPage.getNumber());
        response.setPageSize(orderPage.getSize());
        response.setTotalElements(orderPage.getTotalElements());
        response.setTotalPages(orderPage.getTotalPages());
        response.setLastPage(orderPage.isLast());
        return response;
    }

    @Override
    public AdminOrderDetailDTO getOrderById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", id));
        // Dùng OrderMapperUtil để tránh lặp code mapper
        return OrderMapperUtil.toAdminDetailDTO(order);
    }

    @Override
    @Transactional
    public void updateOrderStatus(Long id, String status) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", id));
        try {
            OrderStatus newStatus = OrderStatus.valueOf(status.toUpperCase());
            if (order.getStatus() != newStatus) {
                OrderStatus oldStatus = order.getStatus();
                order.setStatus(newStatus);
                orderRepository.save(order);

                // Ghi AuditLog — lịch sử thay đổi status
                com.luminous.api.model.AuditLog auditLog = new com.luminous.api.model.AuditLog();
                auditLog.setEntityName("ORDER");
                auditLog.setEntityId(order.getOrderId().toString());
                auditLog.setAction("STATUS_CHANGED");
                auditLog.setDetails(oldStatus.name() + " → " + newStatus.name());
                // Lấy email người thực hiện từ SecurityContext (best effort)
                try {
                    org.springframework.security.core.Authentication auth =
                            org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
                    if (auth != null && auth.isAuthenticated()) {
                        auditLog.setUserEmail(auth.getName());
                    }
                } catch (Exception ignored) {}
                auditLogRepository.save(auditLog);

                // Gửi thông báo lưu vào DB
                if (order.getUser() != null) {
                    String title = "Cập nhật đơn hàng #" + order.getOrderId();
                    String content = "Đơn hàng của bạn đã chuyển sang trạng thái: " + getStatusLabel(newStatus);
                    NotificationDTO notifDTO = notificationService.sendNotification(
                            order.getUser(), title, content, NotificationType.ORDER, order.getOrderId());

                    // Push real-time qua WebSocket — client subscribe /topic/user/{userId}/notifications
                    try {
                        messagingTemplate.convertAndSend(
                                "/topic/user/" + order.getUser().getUserId() + "/notifications",
                                notifDTO
                        );
                    } catch (Exception wsEx) {
                        // Không để WebSocket lỗi ảnh hưởng luồng chính
                        System.err.println("[WS] Push notification failed: " + wsEx.getMessage());
                    }
                }
            }
        } catch (IllegalArgumentException e) {
            throw new APIException("Invalid order status");
        }
    }

    @Override
    @Transactional
    public void confirmBankTransfer(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", id));

        if (order.getPayment() == null || order.getPayment().getMethod() != PaymentMethod.BANK_TRANSFER) {
            throw new APIException("Order is not using Bank Transfer method");
        }

        if (order.getPaymentStatus() == PaymentStatus.PAID) {
            throw new APIException("Order is already paid");
        }

        order.setPaymentStatus(PaymentStatus.PAID);
        order.getPayment().setStatus(PaymentTransactionStatus.SUCCESS);
        order.getPayment().setTransactionId("MANUAL_" + System.currentTimeMillis());

        orderRepository.save(order);
    }

    @Override
    @Transactional
    public void updateShippingInfo(Long id, com.luminous.api.payload.request.ShippingUpdateDTO dto) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", id));
        
        if (order.getShipping() == null) {
            throw new APIException("Order does not have a shipping record");
        }

        order.getShipping().setTrackingCode(dto.getTrackingCode());
        order.getShipping().setShippingUnit(dto.getShippingUnit());
        order.getShipping().setExpectedDeliveryDate(dto.getExpectedDeliveryDate());

        orderRepository.save(order);
    }

    private String getStatusLabel(OrderStatus status) {
        return switch (status) {
            case PENDING -> "Chờ xử lý";
            case PROCESSING -> "Đang xử lý";
            case SHIPPED -> "Đang giao hàng";
            case COMPLETED -> "Hoàn thành";
            case CANCELED -> "Đã hủy";
            default -> status.name();
        };
    }
}
