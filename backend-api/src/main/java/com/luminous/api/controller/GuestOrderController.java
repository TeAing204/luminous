package com.luminous.api.controller;

import com.luminous.api.payload.CustomerOrderDTO;
import com.luminous.api.payload.request.GuestPlaceOrderRequest;
import com.luminous.api.service.interfaces.CustomerOrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public/orders")
public class GuestOrderController {

    @Autowired
    private CustomerOrderService customerOrderService;

    /**
     * Đặt hàng cho khách vãng lai (không cần đăng nhập)
     * POST /api/public/orders/guest
     */
    @PostMapping("/guest")
    public ResponseEntity<CustomerOrderDTO> placeGuestOrder(@Valid @RequestBody GuestPlaceOrderRequest request) {
        CustomerOrderDTO order = customerOrderService.placeGuestOrder(request);
        return ResponseEntity.ok(order);
    }
}
