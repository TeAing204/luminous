package com.luminous.api.service.interfaces;

import com.luminous.api.payload.CustomerOrderDTO;
import com.luminous.api.payload.request.GuestPlaceOrderRequest;
import com.luminous.api.payload.request.PlaceOrderRequest;

import java.util.List;

public interface CustomerOrderService {

    /**
     * Đặt hàng từ giỏ hàng của user đang đăng nhập
     */
    CustomerOrderDTO placeOrder(Long userId, PlaceOrderRequest request);

    /**
     * Đặt hàng cho khách vãng lai (không cần đăng nhập)
     */
    CustomerOrderDTO placeGuestOrder(GuestPlaceOrderRequest request);

    /**
     * Lấy danh sách đơn hàng của user
     */
    List<CustomerOrderDTO> getMyOrders(Long userId);

    /**
     * Lấy chi tiết 1 đơn hàng (chỉ được xem đơn của mình)
     */
    CustomerOrderDTO getOrderDetail(Long userId, Long orderId);

    /**
     * Hủy đơn hàng (chỉ hủy được khi đang PENDING)
     */
    void cancelOrder(Long userId, Long orderId);
}
