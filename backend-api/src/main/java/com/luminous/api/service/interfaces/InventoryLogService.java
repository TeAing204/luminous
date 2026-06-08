package com.luminous.api.service.interfaces;

import com.luminous.api.enums.InventoryReason;
import com.luminous.api.payload.response.InventoryLogDTO;
import com.luminous.api.payload.response.PagedResponse;

public interface InventoryLogService {
    PagedResponse<InventoryLogDTO> getLogs(Long productId, InventoryReason reason, int page, int size, String sortBy, String sortDir);
}
