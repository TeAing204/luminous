package com.luminous.api.service.interfaces;

import com.luminous.api.payload.request.SupplierRequest;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.payload.response.SupplierDTO;

public interface SupplierService {
    PagedResponse<SupplierDTO> getAllSuppliers(int page, int size, String sortBy, String sortDir, String keyword);
    SupplierDTO getSupplierById(Long id);
    SupplierDTO createSupplier(SupplierRequest request);
    SupplierDTO updateSupplier(Long id, SupplierRequest request);
    void deleteSupplier(Long id);
}
