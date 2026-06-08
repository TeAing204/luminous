package com.luminous.api.controller;

import com.luminous.api.config.AppConstants;
import com.luminous.api.payload.AdminOrderDetailDTO;
import com.luminous.api.payload.AdminOrderListDTO;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.service.interfaces.AdminOrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/orders")
@PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('ORDERS_VIEW')")
public class AdminOrderController {

    @Autowired
    private AdminOrderService adminOrderService;

    @GetMapping
    public ResponseEntity<PagedResponse<AdminOrderListDTO>> getAllOrders(
            @RequestParam(required = false) String status,
            @RequestParam(name = "pageNumber", defaultValue = AppConstants.PAGE_NUMBER) int pageNumber,
            @RequestParam(name = "pageSize", defaultValue = AppConstants.PAGE_SIZE) int pageSize,
            @RequestParam(name = "sortBy", defaultValue = "createdAt") String sortBy,
            @RequestParam(name = "sortDir", defaultValue = AppConstants.SORT_DIR) String sortDir) {
        return ResponseEntity.ok(adminOrderService.getAllOrders(status, pageNumber, pageSize, sortBy, sortDir));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AdminOrderDetailDTO> getOrderById(@PathVariable Long id) {
        return ResponseEntity.ok(adminOrderService.getOrderById(id));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        adminOrderService.updateOrderStatus(id, status);
        return ResponseEntity.ok("Trạng thái đơn hàng cập nhật thành công.");
    }

    @PutMapping("/{id}/confirm-bank-transfer")
    public ResponseEntity<?> confirmBankTransfer(@PathVariable Long id) {
        adminOrderService.confirmBankTransfer(id);
        return ResponseEntity.ok("Chuyển khoản xác nhận thành công. Trạng thái thanh toán đổi thành PAID.");
    }

    @PutMapping("/{id}/shipping")
    public ResponseEntity<?> updateShippingInfo(
            @PathVariable Long id,
            @RequestBody com.luminous.api.payload.request.ShippingUpdateDTO dto) {
        adminOrderService.updateShippingInfo(id, dto);
        return ResponseEntity.ok("Cập nhật thông tin vận chuyển thành công.");
    }
}
