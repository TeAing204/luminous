package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;

import com.luminous.api.enums.InventoryReason;
import com.luminous.api.enums.PurchaseOrderStatus;
import com.luminous.api.exception.ResourceNotFoundException;
import com.luminous.api.model.*;
import com.luminous.api.payload.request.PurchaseOrderItemRequest;
import com.luminous.api.payload.request.PurchaseOrderRequest;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.payload.response.PurchaseOrderDTO;
import com.luminous.api.repository.InventoryLogRepository;
import com.luminous.api.repository.ProductVariantRepository;
import com.luminous.api.repository.PurchaseOrderRepository;
import com.luminous.api.repository.SupplierRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PurchaseOrderServiceImpl implements PurchaseOrderService {

    @Autowired
    private PurchaseOrderRepository purchaseOrderRepository;
    @Autowired
    private SupplierRepository supplierRepository;
    @Autowired
    private ProductVariantRepository productVariantRepository;
    @Autowired
    private InventoryLogRepository inventoryLogRepository;
    @Autowired
    private ModelMapper modelMapper;
    @Autowired
    private ProductService productService;

    @Override
    public PagedResponse<PurchaseOrderDTO> getAllPurchaseOrders(int page, int size, String sortBy, String sortDir,
            Long supplierId, PurchaseOrderStatus status) {
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<PurchaseOrder> poPage;
        if (supplierId != null) {
            poPage = purchaseOrderRepository.findBySupplierId(supplierId, pageable);
        } else if (status != null) {
            poPage = purchaseOrderRepository.findByStatus(status, pageable);
        } else {
            poPage = purchaseOrderRepository.findAll(pageable);
        }

        List<PurchaseOrderDTO> content = poPage.getContent().stream()
                .map(po -> modelMapper.map(po, PurchaseOrderDTO.class))
                .collect(Collectors.toList());

        return new PagedResponse<>(
                content,
                poPage.getNumber(),
                poPage.getSize(),
                poPage.getTotalElements(),
                poPage.getTotalPages(),
                poPage.isLast());
    }

    @Override
    public PurchaseOrderDTO getPurchaseOrderById(Long id) {
        PurchaseOrder po = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PurchaseOrder", "id", id));
        return modelMapper.map(po, PurchaseOrderDTO.class);
    }

    @Override
    @Transactional
    public PurchaseOrderDTO createPurchaseOrder(PurchaseOrderRequest request) {
        Supplier supplier = supplierRepository.findById(request.getSupplierId())
                .orElseThrow(() -> new ResourceNotFoundException("Supplier", "id", request.getSupplierId()));

        PurchaseOrder po = new PurchaseOrder();
        po.setSupplier(supplier);
        po.setNote(request.getNote());
        po.setExpectedDate(request.getExpectedDate());
        po.setStatus(PurchaseOrderStatus.PENDING);

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (var itemReq : request.getItems()) {
            ProductVariant variant = productVariantRepository.findById(itemReq.getProductVariantId())
                    .orElseThrow(
                            () -> new ResourceNotFoundException("ProductVariant", "id", itemReq.getProductVariantId()));

            PurchaseOrderItem item = new PurchaseOrderItem();
            item.setPurchaseOrder(po);
            item.setProductVariant(variant);
            item.setQuantity(itemReq.getQuantity());
            item.setImportPrice(itemReq.getImportPrice());

            po.getItems().add(item);
            totalAmount = totalAmount.add(itemReq.getImportPrice().multiply(new BigDecimal(itemReq.getQuantity())));
        }

        po.setTotalAmount(totalAmount);
        PurchaseOrder savedPo = purchaseOrderRepository.save(po);

        return modelMapper.map(savedPo, PurchaseOrderDTO.class);
    }

    @Override
    @Transactional
    public PurchaseOrderDTO updatePurchaseOrderStatus(Long id, PurchaseOrderStatus status) {
        PurchaseOrder po = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PurchaseOrder", "id", id));

        // Nếu chuyển từ trạng thái khác sang COMPLETED -> Tăng kho
        if (po.getStatus() != PurchaseOrderStatus.COMPLETED && status == PurchaseOrderStatus.COMPLETED) {
            for (PurchaseOrderItem item : po.getItems()) {
                ProductVariant variant = item.getProductVariant();
                variant.setStockQuantity(variant.getStockQuantity() + item.getQuantity());
                productVariantRepository.save(variant);

                InventoryLog log = new InventoryLog();
                log.setProductVariant(variant);
                log.setChangeQuantity(item.getQuantity());
                log.setReason(InventoryReason.IMPORT);
                log.setReferenceId("PO-" + po.getId());
                inventoryLogRepository.save(log);

                // Cập nhật trạng thái sản phẩm
                if (variant.getProduct() != null) {
                    productService.updateProductStatusBasedOnStock(variant.getProduct().getProductId());
                }
            }
        }

        po.setStatus(status);
        PurchaseOrder updatedPo = purchaseOrderRepository.save(po);
        return modelMapper.map(updatedPo, PurchaseOrderDTO.class);
    }
}
