package com.luminous.api.controller;

import com.luminous.api.payload.request.UserAddressRequest;
import com.luminous.api.payload.response.UserAddressDTO;
import com.luminous.api.security.service.UserDetailsImpl;
import com.luminous.api.service.interfaces.UserAddressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/profile/addresses")
@RequiredArgsConstructor
public class UserAddressController {

    private final UserAddressService addressService;

    private Long getCurrentUserId() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userDetails.getId();
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<UserAddressDTO>> getMyAddresses() {
        return ResponseEntity.ok(addressService.getUserAddresses(getCurrentUserId()));
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<UserAddressDTO> createAddress(@Valid @RequestBody UserAddressRequest request) {
        return new ResponseEntity<>(addressService.createAddress(getCurrentUserId(), request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<UserAddressDTO> updateAddress(@PathVariable Long id, @Valid @RequestBody UserAddressRequest request) {
        return ResponseEntity.ok(addressService.updateAddress(getCurrentUserId(), id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<String> deleteAddress(@PathVariable Long id) {
        addressService.deleteAddress(getCurrentUserId(), id);
        return ResponseEntity.ok("Xoá địa chỉ thành công");
    }

    @PatchMapping("/{id}/default")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<String> setDefaultAddress(@PathVariable Long id) {
        addressService.setDefaultAddress(getCurrentUserId(), id);
        return ResponseEntity.ok("Cập nhật địa chỉ mặc định thành công");
    }
}
