package com.luminous.api.controller;

import com.luminous.api.model.AuditLog;
import com.luminous.api.payload.CustomerOrderDTO;
import com.luminous.api.payload.MessageResponse;
import com.luminous.api.payload.OrderStatusHistoryDTO;
import com.luminous.api.payload.request.PlaceOrderRequest;
import com.luminous.api.repository.AuditLogRepository;
import com.luminous.api.security.service.UserDetailsImpl;
import com.luminous.api.service.interfaces.CustomerOrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/orders")
public class CustomerOrderController {

    @Autowired
    private CustomerOrderService customerOrderService;

    @Autowired
    private AuditLogRepository auditLogRepository;

    private Long getCurrentUserId() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userDetails.getId();
    }

    // ==================== ĐẶT HÀNG ====================
    @PostMapping
    public ResponseEntity<CustomerOrderDTO> placeOrder(@Valid @RequestBody PlaceOrderRequest request) {
        CustomerOrderDTO order = customerOrderService.placeOrder(getCurrentUserId(), request);
        return ResponseEntity.ok(order);
    }

    // ==================== DANH SÁCH ĐƠN HÀNG CỦA TÔI ====================
    @GetMapping
    public ResponseEntity<List<CustomerOrderDTO>> getMyOrders() {
        return ResponseEntity.ok(customerOrderService.getMyOrders(getCurrentUserId()));
    }

    // ==================== CHI TIẾT ĐƠN HÀNG ====================
    @GetMapping("/{orderId}")
    public ResponseEntity<CustomerOrderDTO> getOrderDetail(@PathVariable Long orderId) {
        return ResponseEntity.ok(customerOrderService.getOrderDetail(getCurrentUserId(), orderId));
    }

    // ==================== LỊCH SỬ TRẠNG THÁI ĐƠN HÀNG ====================
    @GetMapping("/{orderId}/status-history")
    public ResponseEntity<List<OrderStatusHistoryDTO>> getStatusHistory(@PathVariable Long orderId) {
        List<AuditLog> logs = auditLogRepository
                .findByEntityNameAndEntityIdOrderByCreatedAtAsc("ORDER", orderId.toString());

        List<OrderStatusHistoryDTO> history = logs.stream().map(log -> {
            OrderStatusHistoryDTO dto = new OrderStatusHistoryDTO();
            dto.setDescription(log.getDetails());
            dto.setChangedAt(log.getCreatedAt());
            dto.setChangedBy(log.getUserEmail());
            // Parse trạng thái từ details (VD: "PENDING → PROCESSING")
            if (log.getDetails() != null && log.getDetails().contains("→")) {
                String toStatus = log.getDetails().split("→")[1].trim();
                dto.setStatus(toStatus);
                dto.setStatusLabel(toStatusLabel(toStatus));
            } else {
                dto.setStatus(log.getAction());
                dto.setStatusLabel(log.getAction());
            }
            return dto;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(history);
    }

    // ==================== HỦY ĐƠN HÀNG ====================
    @PutMapping("/{orderId}/cancel")
    public ResponseEntity<?> cancelOrder(@PathVariable Long orderId) {
        customerOrderService.cancelOrder(getCurrentUserId(), orderId);
        return ResponseEntity.ok(new MessageResponse("Đơn hàng đã được hủy thành công"));
    }

    private String toStatusLabel(String status) {
        return switch (status) {
            case "PENDING"    -> "Chờ xử lý";
            case "PROCESSING" -> "Đang xử lý";
            case "SHIPPED"    -> "Đang giao hàng";
            case "COMPLETED"  -> "Hoàn thành";
            case "CANCELED"   -> "Đã hủy";
            default           -> status;
        };
    }
}
