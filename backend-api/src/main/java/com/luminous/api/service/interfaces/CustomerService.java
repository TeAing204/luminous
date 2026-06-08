package com.luminous.api.service.interfaces;

import com.luminous.api.payload.CustomerDTO;
import com.luminous.api.payload.CustomerDetailDTO;
import com.luminous.api.payload.response.PagedResponse;

import java.util.Map;

public interface CustomerService {
    PagedResponse<CustomerDTO> getCustomers(String keyword, String status, int pageNumber, int pageSize, String sortBy, String sortDir);
    CustomerDetailDTO getCustomerById(Long id);
    void toggleCustomerStatus(Long id);
    void updateAdminNotes(Long id, Map<String, String> request);
}
