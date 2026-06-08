package com.luminous.api.service.interfaces;

import com.luminous.api.enums.PurchaseOrderStatus;
import com.luminous.api.payload.request.PurchaseOrderRequest;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.payload.response.PurchaseOrderDTO;

public interface PurchaseOrderService {
    PagedResponse<PurchaseOrderDTO> getAllPurchaseOrders(int page, int size, String sortBy, String sortDir, Long supplierId, PurchaseOrderStatus status);
    PurchaseOrderDTO getPurchaseOrderById(Long id);
    PurchaseOrderDTO createPurchaseOrder(PurchaseOrderRequest request);
    PurchaseOrderDTO updatePurchaseOrderStatus(Long id, PurchaseOrderStatus status);
}
