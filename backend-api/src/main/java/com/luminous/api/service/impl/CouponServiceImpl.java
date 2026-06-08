package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;

import com.luminous.api.payload.request.CouponRequest;
import com.luminous.api.payload.CouponDTO;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.model.Coupon;
import com.luminous.api.repository.CouponRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CouponServiceImpl implements CouponService {

    @Autowired
    private CouponRepository couponRepository;

    @Override
    public PagedResponse<CouponDTO> getAllCoupons(String keyword, int pageNumber, int pageSize, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(pageNumber, pageSize, sort);

        Page<Coupon> page;
        if (keyword != null && !keyword.isEmpty()) {
            page = couponRepository.findByCodeContainingIgnoreCase(keyword, pageable);
        } else {
            page = couponRepository.findAll(pageable);
        }

        List<CouponDTO> content = page.getContent().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());

        PagedResponse<CouponDTO> response = new PagedResponse<>();
        response.setContent(content);
        response.setPageNumber(page.getNumber());
        response.setPageSize(page.getSize());
        response.setTotalElements(page.getTotalElements());
        response.setTotalPages(page.getTotalPages());
        response.setLastPage(page.isLast());
        return response;
    }

    @Override
    public CouponDTO getCouponById(Long id) {
        Coupon coupon = findCouponById(id);
        return mapToDTO(coupon);
    }

    @Override
    public CouponDTO createCoupon(CouponRequest request) {
        if (couponRepository.findByCode(request.getCode()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã giảm giá đã tồn tại");
        }
        Coupon coupon = new Coupon();
        mapRequestToEntity(request, coupon);
        return mapToDTO(couponRepository.save(coupon));
    }

    @Override
    public CouponDTO updateCoupon(Long id, CouponRequest request) {
        Coupon coupon = findCouponById(id);
        if (!coupon.getCode().equals(request.getCode()) && couponRepository.findByCode(request.getCode()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã giảm giá đã tồn tại");
        }
        mapRequestToEntity(request, coupon);
        return mapToDTO(couponRepository.save(coupon));
    }

    @Override
    public void toggleCouponStatus(Long id) {
        Coupon coupon = findCouponById(id);
        // Toggle giữa active và inactive (không xóa khỏi DB)
        coupon.setActive(!coupon.isActive());
        couponRepository.save(coupon);
    }

    @Override
    public Coupon validateCoupon(String code, BigDecimal orderValue) {
        Coupon coupon = couponRepository.findByCode(code)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mã giảm giá không tồn tại"));

        if (!coupon.isActive()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã giảm giá đã bị khoá");
        }
        LocalDateTime now = LocalDateTime.now();
        if (coupon.getStartDate() != null && now.isBefore(coupon.getStartDate())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã giảm giá chưa đến thời gian sử dụng");
        }
        if (coupon.getEndDate() != null && now.isAfter(coupon.getEndDate())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã giảm giá đã hết hạn");
        }
        if (coupon.getUsageLimit() != null) {
            int usedCount = coupon.getUsedCount() != null ? coupon.getUsedCount() : 0;
            if (usedCount >= coupon.getUsageLimit()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã giảm giá đã hết lượt sử dụng");
            }
        }
        if (coupon.getMinOrderValue() != null && orderValue.compareTo(coupon.getMinOrderValue()) < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giá trị đơn hàng chưa đạt mức tối thiểu để sử dụng mã này");
        }
        return coupon;
    }

    // ==================== HELPERS ====================

    private Coupon findCouponById(Long id) {
        return couponRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy mã giảm giá"));
    }

    private CouponDTO mapToDTO(Coupon coupon) {
        CouponDTO dto = new CouponDTO();
        dto.setCouponId(coupon.getCouponId());
        dto.setCode(coupon.getCode());
        dto.setDiscountType(coupon.getDiscountType() != null ? coupon.getDiscountType().name() : null);
        dto.setDiscountValue(coupon.getDiscountValue());
        dto.setMinOrderValue(coupon.getMinOrderValue());
        dto.setMaxDiscount(coupon.getMaxDiscount());
        dto.setUsageLimit(coupon.getUsageLimit());
        dto.setUsedCount(coupon.getUsedCount() != null ? coupon.getUsedCount() : 0);
        dto.setStartDate(coupon.getStartDate());
        dto.setEndDate(coupon.getEndDate());
        dto.setActive(coupon.isActive());
        return dto;
    }

    private void mapRequestToEntity(CouponRequest request, Coupon coupon) {
        coupon.setCode(request.getCode().toUpperCase());
        coupon.setDiscountType(request.getDiscountType());
        coupon.setDiscountValue(request.getDiscountValue());
        coupon.setMinOrderValue(request.getMinOrderValue());
        coupon.setMaxDiscount(request.getMaxDiscount());
        coupon.setUsageLimit(request.getUsageLimit());
        coupon.setStartDate(request.getStartDate());
        coupon.setEndDate(request.getEndDate());
        coupon.setActive(request.isActive());
    }
}
