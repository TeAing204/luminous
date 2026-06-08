package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;

import com.luminous.api.exception.ResourceNotFoundException;
import com.luminous.api.model.Supplier;
import com.luminous.api.payload.request.SupplierRequest;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.payload.response.SupplierDTO;
import com.luminous.api.repository.SupplierRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class SupplierServiceImpl implements SupplierService {

    @Autowired
    private SupplierRepository supplierRepository;
    @Autowired
    private ModelMapper modelMapper;

    @Override
    public PagedResponse<SupplierDTO> getAllSuppliers(int page, int size, String sortBy, String sortDir, String keyword) {
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<Supplier> supplierPage;
        if (keyword != null && !keyword.isEmpty()) {
            supplierPage = supplierRepository.findByNameContainingIgnoreCase(keyword, pageable);
        } else {
            supplierPage = supplierRepository.findAll(pageable);
        }

        List<SupplierDTO> content = supplierPage.getContent().stream()
                .map(supplier -> modelMapper.map(supplier, SupplierDTO.class))
                .collect(Collectors.toList());

        return new PagedResponse<>(
                content,
                supplierPage.getNumber(),
                supplierPage.getSize(),
                supplierPage.getTotalElements(),
                supplierPage.getTotalPages(),
                supplierPage.isLast()
        );
    }

    @Override
    public SupplierDTO getSupplierById(Long id) {
        Supplier supplier = supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier", "id", id));
        return modelMapper.map(supplier, SupplierDTO.class);
    }

    @Override
    @Transactional
    public SupplierDTO createSupplier(SupplierRequest request) {
        if (supplierRepository.existsByName(request.getName())) {
            throw new RuntimeException("Tên nhà cung cấp đã tồn tại!");
        }
        Supplier supplier = modelMapper.map(request, Supplier.class);
        if (request.getIsActive() != null) {
            supplier.setActive(request.getIsActive());
        }
        Supplier savedSupplier = supplierRepository.save(supplier);
        return modelMapper.map(savedSupplier, SupplierDTO.class);
    }

    @Override
    @Transactional
    public SupplierDTO updateSupplier(Long id, SupplierRequest request) {
        Supplier supplier = supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier", "id", id));
                
        supplier.setName(request.getName());
        supplier.setEmail(request.getEmail());
        supplier.setPhone(request.getPhone());
        supplier.setAddress(request.getAddress());
        if (request.getIsActive() != null) {
            supplier.setActive(request.getIsActive());
        }

        Supplier updatedSupplier = supplierRepository.save(supplier);
        return modelMapper.map(updatedSupplier, SupplierDTO.class);
    }

    @Override
    @Transactional
    public void deleteSupplier(Long id) {
        Supplier supplier = supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier", "id", id));
        supplierRepository.delete(supplier);
    }
}
