package com.luminous.api.controller;

import com.luminous.api.config.AppConstants;
import com.luminous.api.payload.StaffDTO;
import com.luminous.api.payload.request.StaffRequest;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.service.interfaces.StaffService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/staff")
@PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('USERS_VIEW', 'USERS_CREATE', 'STAFF_VIEW', 'STAFF_CREATE')")
public class StaffController {

    @Autowired
    private StaffService staffService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('USERS_VIEW', 'STAFF_VIEW')")
    public ResponseEntity<PagedResponse<StaffDTO>> getAllStaff(
            @RequestParam(name = "pageNumber", defaultValue = AppConstants.PAGE_NUMBER) int pageNumber,
            @RequestParam(name = "pageSize", defaultValue = AppConstants.PAGE_SIZE) int pageSize,
            @RequestParam(required = false) String keyword,
            @RequestParam(name = "sortBy", defaultValue = "userId") String sortBy,
            @RequestParam(name = "sortDir", defaultValue = AppConstants.SORT_DIR) String sortDir) {
        return ResponseEntity.ok(staffService.getStaffList(keyword, pageNumber, pageSize, sortBy, sortDir));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('USERS_VIEW', 'STAFF_VIEW')")
    public ResponseEntity<StaffDTO> getStaffById(@PathVariable Long id) {
        return ResponseEntity.ok(staffService.getStaffById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('USERS_CREATE', 'STAFF_CREATE')")
    public ResponseEntity<StaffDTO> createStaff(@Valid @RequestBody StaffRequest request) {
        return ResponseEntity.ok(staffService.createStaff(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('USERS_UPDATE', 'STAFF_UPDATE')")
    public ResponseEntity<StaffDTO> updateStaff(@PathVariable Long id, @Valid @RequestBody StaffRequest request) {
        return ResponseEntity.ok(staffService.updateStaff(id, request));
    }

    @PatchMapping("/{id}/toggle-status")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('USERS_UPDATE', 'STAFF_UPDATE')")
    public ResponseEntity<Void> toggleStaffStatus(@PathVariable Long id) {
        staffService.toggleStaffStatus(id);
        return ResponseEntity.ok().build();
    }
}
