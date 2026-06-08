package com.luminous.api.service.impl;

import com.luminous.api.enums.InventoryReason;
import com.luminous.api.model.InventoryLog;
import com.luminous.api.payload.response.InventoryLogDTO;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.repository.InventoryLogRepository;
import com.luminous.api.service.interfaces.InventoryLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class InventoryLogServiceImpl implements InventoryLogService {

    @Autowired
    private InventoryLogRepository inventoryLogRepository;

    @Override
    public PagedResponse<InventoryLogDTO> getLogs(Long productId, InventoryReason reason, int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<InventoryLog> logPage = inventoryLogRepository.findByFilters(productId, reason, pageable);

        List<InventoryLogDTO> content = logPage.getContent().stream().map(log -> {
            InventoryLogDTO dto = new InventoryLogDTO();
            dto.setLogId(log.getLogId());
            dto.setChangeQuantity(log.getChangeQuantity());
            dto.setReason(log.getReason());
            dto.setReferenceId(log.getReferenceId());
            dto.setCreatedAt(log.getCreatedAt());

            if (log.getProductVariant() != null) {
                dto.setVariantId(log.getProductVariant().getVariantId());
                dto.setSku(log.getProductVariant().getSku());
                if (log.getProductVariant().getProduct() != null) {
                    dto.setProductId(log.getProductVariant().getProduct().getProductId());
                    dto.setProductName(log.getProductVariant().getProduct().getName());
                }
            }
            return dto;
        }).collect(Collectors.toList());

        return new PagedResponse<>(
                content,
                logPage.getNumber(),
                logPage.getSize(),
                logPage.getTotalElements(),
                logPage.getTotalPages(),
                logPage.isLast()
        );
    }
}
