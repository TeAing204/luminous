package com.luminous.api.service.interfaces;

import com.luminous.api.payload.AdminOrderDetailDTO;
import com.luminous.api.payload.AdminOrderListDTO;
import com.luminous.api.payload.response.PagedResponse;

public interface AdminOrderService {
    PagedResponse<AdminOrderListDTO> getAllOrders(String statusFilter, int pageNumber, int pageSize, String sortBy, String sortDir);
    AdminOrderDetailDTO getOrderById(Long id);
    void updateOrderStatus(Long id, String status);
    void confirmBankTransfer(Long id);
    void updateShippingInfo(Long id, com.luminous.api.payload.request.ShippingUpdateDTO dto);
}
