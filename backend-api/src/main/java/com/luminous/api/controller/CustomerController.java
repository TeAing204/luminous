package com.luminous.api.controller;

import com.luminous.api.config.AppConstants;
import com.luminous.api.payload.CustomerDTO;
import com.luminous.api.payload.CustomerDetailDTO;
import com.luminous.api.payload.MessageResponse;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.service.interfaces.CustomerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/customers")
public class CustomerController {

    @Autowired
    private CustomerService customerService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('MANAGER') or hasAuthority('CUSTOMER_VIEW')")
    public ResponseEntity<PagedResponse<CustomerDTO>> getCustomers(
            @RequestParam(name = "keyword", required = false) String keyword,
            @RequestParam(name = "status", required = false) String status,
            @RequestParam(name = "pageNumber", defaultValue = AppConstants.PAGE_NUMBER) int pageNumber,
            @RequestParam(name = "pageSize", defaultValue = AppConstants.PAGE_SIZE) int pageSize,
            @RequestParam(name = "sortBy", defaultValue = "createdAt") String sortBy,
            @RequestParam(name = "sortDir", defaultValue = AppConstants.SORT_DIR) String sortDir) {
        return ResponseEntity.ok(customerService.getCustomers(keyword, status, pageNumber, pageSize, sortBy, sortDir));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('MANAGER') or hasAuthority('CUSTOMER_VIEW')")
    public ResponseEntity<CustomerDetailDTO> getCustomerById(@PathVariable Long id) {
        return ResponseEntity.ok(customerService.getCustomerById(id));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN') or hasRole('MANAGER') or hasAuthority('CUSTOMER_UPDATE')")
    public ResponseEntity<MessageResponse> toggleCustomerStatus(@PathVariable Long id) {
        customerService.toggleCustomerStatus(id);
        return ResponseEntity.ok(new MessageResponse("Đã cập nhật trạng thái khách hàng!"));
    }

    @PutMapping("/{id}/notes")
    @PreAuthorize("hasRole('ADMIN') or hasRole('MANAGER') or hasAuthority('CUSTOMER_UPDATE')")
    public ResponseEntity<MessageResponse> updateCustomerNotes(@PathVariable Long id, @RequestBody Map<String, String> request) {
        customerService.updateAdminNotes(id, request);
        return ResponseEntity.ok(new MessageResponse("Đã cập nhật ghi chú nội bộ!"));
    }
}
