package com.luminous.api.controller;

import com.luminous.api.config.AppConstants;
import com.luminous.api.payload.BrandDTO;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.service.interfaces.BrandService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class BrandController {

    @Autowired
    private BrandService brandService;

    // ==================== TẠO THƯƠNG HIỆU MỚI ====================
    @PostMapping("/admin/brands")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('BRANDS_CREATE')")
    public ResponseEntity<BrandDTO> createBrand(@Valid @RequestBody BrandDTO brandDTO) {
        BrandDTO savedBrand = brandService.createBrand(brandDTO);
        return new ResponseEntity<>(savedBrand, HttpStatus.CREATED);
    }

    // ==================== LẤY TẤT CẢ THƯƠNG HIỆU (PHÂN TRANG) ====================
    @GetMapping("/public/brands")
    public ResponseEntity<PagedResponse<BrandDTO>> getAllBrands(
            @RequestParam(name = "pageNumber", defaultValue = AppConstants.PAGE_NUMBER) int pageNumber,
            @RequestParam(name = "pageSize", defaultValue = "50") int pageSize,
            @RequestParam(name = "sortBy", defaultValue = "name") String sortBy,
            @RequestParam(name = "sortDir", defaultValue = "asc") String sortDir) {
        return ResponseEntity.ok(brandService.getAllBrands(pageNumber, pageSize, sortBy, sortDir));
    }

    // ==================== LẤY TẤT CẢ (KHÔNG PHÂN TRANG - cho dropdown) ====================
    @GetMapping("/public/brands/all")
    public ResponseEntity<List<BrandDTO>> getAllBrandsList() {
        return ResponseEntity.ok(brandService.getAllBrandsList());
    }

    // ==================== LẤY THƯƠNG HIỆU THEO ID ====================
    @GetMapping("/public/brands/{brandId}")
    public ResponseEntity<BrandDTO> getBrandById(@PathVariable Long brandId) {
        BrandDTO brand = brandService.getBrandById(brandId);
        return ResponseEntity.ok(brand);
    }

    // ==================== CẬP NHẬT THƯƠNG HIỆU ====================
    @PutMapping("/admin/brands/{brandId}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('BRANDS_UPDATE')")
    public ResponseEntity<BrandDTO> updateBrand(@PathVariable Long brandId,
                                                @Valid @RequestBody BrandDTO brandDTO) {
        BrandDTO updatedBrand = brandService.updateBrand(brandId, brandDTO);
        return ResponseEntity.ok(updatedBrand);
    }

    // ==================== XÓA THƯƠNG HIỆU ====================
    @DeleteMapping("/admin/brands/{brandId}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('BRANDS_DELETE')")
    public ResponseEntity<BrandDTO> deleteBrand(@PathVariable Long brandId) {
        BrandDTO deletedBrand = brandService.deleteBrand(brandId);
        return ResponseEntity.ok(deletedBrand);
    }
}
