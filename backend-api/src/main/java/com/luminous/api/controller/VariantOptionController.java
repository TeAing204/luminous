package com.luminous.api.controller;

import com.luminous.api.model.VariantOption;
import com.luminous.api.repository.VariantOptionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class VariantOptionController {

    @Autowired
    private VariantOptionRepository variantOptionRepository;

    /**
     * Lấy tất cả VariantOptions kèm values
     * GET /api/public/variant-options
     */
    @GetMapping("/api/public/variant-options")
    public ResponseEntity<List<VariantOption>> getAllOptions() {
        return ResponseEntity.ok(variantOptionRepository.findAll());
    }
}
