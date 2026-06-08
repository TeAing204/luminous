package com.luminous.api.service.interfaces;

import com.luminous.api.payload.CouponDTO;
import com.luminous.api.payload.request.CouponRequest;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.model.Coupon;

import java.math.BigDecimal;

public interface CouponService {
    PagedResponse<CouponDTO> getAllCoupons(String keyword, int pageNumber, int pageSize, String sortBy, String sortDir);
    CouponDTO getCouponById(Long id);
    CouponDTO createCoupon(CouponRequest request);
    CouponDTO updateCoupon(Long id, CouponRequest request);
    void toggleCouponStatus(Long id);
    Coupon validateCoupon(String code, BigDecimal orderValue);
}
