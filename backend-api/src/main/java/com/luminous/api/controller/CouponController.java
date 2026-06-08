package com.luminous.api.controller;

import com.luminous.api.config.AppConstants;
import com.luminous.api.payload.CouponDTO;
import com.luminous.api.payload.request.CouponRequest;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.model.Coupon;
import com.luminous.api.service.interfaces.CouponService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api")
public class CouponController {

    @Autowired
    private CouponService couponService;

    // === ADMIN ENDPOINTS ===

    @GetMapping("/admin/coupons")
    @PreAuthorize("hasRole('ADMIN') or hasRole('MANAGER') or hasAuthority('COUPON_VIEW')")
    public ResponseEntity<PagedResponse<CouponDTO>> getAllCoupons(
            @RequestParam(name = "pageNumber", defaultValue = AppConstants.PAGE_NUMBER) int pageNumber,
            @RequestParam(name = "pageSize", defaultValue = AppConstants.PAGE_SIZE) int pageSize,
            @RequestParam(required = false) String keyword,
            @RequestParam(name = "sortBy", defaultValue = "couponId") String sortBy,
            @RequestParam(name = "sortDir", defaultValue = AppConstants.SORT_DIR) String sortDir) {
        return ResponseEntity.ok(couponService.getAllCoupons(keyword, pageNumber, pageSize, sortBy, sortDir));
    }

    @GetMapping("/admin/coupons/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('MANAGER') or hasAuthority('COUPON_VIEW')")
    public ResponseEntity<CouponDTO> getCouponById(@PathVariable Long id) {
        return ResponseEntity.ok(couponService.getCouponById(id));
    }

    @PostMapping("/admin/coupons")
    @PreAuthorize("hasRole('ADMIN') or hasRole('MANAGER') or hasAuthority('COUPON_CREATE')")
    public ResponseEntity<CouponDTO> createCoupon(@Valid @RequestBody CouponRequest request) {
        return ResponseEntity.ok(couponService.createCoupon(request));
    }

    @PutMapping("/admin/coupons/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('MANAGER') or hasAuthority('COUPON_UPDATE')")
    public ResponseEntity<CouponDTO> updateCoupon(@PathVariable Long id, @Valid @RequestBody CouponRequest request) {
        return ResponseEntity.ok(couponService.updateCoupon(id, request));
    }

    @DeleteMapping("/admin/coupons/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('MANAGER') or hasAuthority('COUPON_DELETE')")
    public ResponseEntity<Void> toggleCouponStatus(@PathVariable Long id) {
        couponService.toggleCouponStatus(id);
        return ResponseEntity.ok().build();
    }

    // === PUBLIC/CUSTOMER ENDPOINTS ===

    @GetMapping("/coupons/validate")
    public ResponseEntity<Coupon> validateCoupon(
            @RequestParam String code,
            @RequestParam BigDecimal orderValue) {
        return ResponseEntity.ok(couponService.validateCoupon(code, orderValue));
    }
}
