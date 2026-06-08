package com.luminous.api.controller;

import com.luminous.api.enums.InventoryReason;
import com.luminous.api.payload.response.InventoryLogDTO;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.service.interfaces.InventoryLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/inventory/logs")
@PreAuthorize("hasAnyRole('Admin', 'ADMIN') or hasAuthority('INVENTORY_VIEW')")
public class InventoryLogController {

    @Autowired
    private InventoryLogService inventoryLogService;

    @GetMapping
    public ResponseEntity<PagedResponse<InventoryLogDTO>> getInventoryLogs(
            @RequestParam(value = "productId", required = false) Long productId,
            @RequestParam(value = "reason", required = false) InventoryReason reason,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "20") int size,
            @RequestParam(value = "sortBy", defaultValue = "createdAt") String sortBy,
            @RequestParam(value = "sortDir", defaultValue = "desc") String sortDir
    ) {
        return ResponseEntity.ok(inventoryLogService.getLogs(productId, reason, page, size, sortBy, sortDir));
    }
}
