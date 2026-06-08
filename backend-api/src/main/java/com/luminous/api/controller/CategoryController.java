package com.luminous.api.controller;

import com.luminous.api.config.AppConstants;
import com.luminous.api.payload.CategoryDTO;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.service.interfaces.CategoryService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CategoryController {

    @Autowired
    private CategoryService categoryService;

    // ==================== TẠO DANH MỤC MỚI ====================
    @PostMapping("/admin/categories")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('CATEGORIES_CREATE')")
    public ResponseEntity<CategoryDTO> createCategory(@Valid @RequestBody CategoryDTO categoryDTO) {
        CategoryDTO savedCategory = categoryService.createCategory(categoryDTO);
        return new ResponseEntity<>(savedCategory, HttpStatus.CREATED);
    }

    // ==================== LẤY TẤT CẢ DANH MỤC (PHÂN TRANG) ====================
    @GetMapping("/public/categories")
    public ResponseEntity<PagedResponse<CategoryDTO>> getAllCategories(
            @RequestParam(name = "pageNumber", defaultValue = AppConstants.PAGE_NUMBER) int pageNumber,
            @RequestParam(name = "pageSize", defaultValue = "50") int pageSize,
            @RequestParam(name = "sortBy", defaultValue = "name") String sortBy,
            @RequestParam(name = "sortDir", defaultValue = "asc") String sortDir) {
        return ResponseEntity.ok(categoryService.getAllCategories(pageNumber, pageSize, sortBy, sortDir));
    }

    // ==================== LẤY TẤT CẢ (KHÔNG PHÂN TRANG - cho dropdown) ====================
    @GetMapping("/public/categories/all")
    public ResponseEntity<List<CategoryDTO>> getAllCategoriesList() {
        return ResponseEntity.ok(categoryService.getAllCategoriesList());
    }

    // ==================== LẤY CÂY DANH MỤC (CHA - CON) ====================
    @GetMapping("/public/categories/tree")
    public ResponseEntity<List<CategoryDTO>> getCategoryTree() {
        List<CategoryDTO> tree = categoryService.getCategoryTree();
        return ResponseEntity.ok(tree);
    }

    // ==================== LẤY DANH MỤC THEO ID ====================
    @GetMapping("/public/categories/{categoryId}")
    public ResponseEntity<CategoryDTO> getCategoryById(@PathVariable Long categoryId) {
        CategoryDTO category = categoryService.getCategoryById(categoryId);
        return ResponseEntity.ok(category);
    }

    // ==================== CẬP NHẬT DANH MỤC ====================
    @PutMapping("/admin/categories/{categoryId}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('CATEGORIES_UPDATE')")
    public ResponseEntity<CategoryDTO> updateCategory(@PathVariable Long categoryId,
                                                      @Valid @RequestBody CategoryDTO categoryDTO) {
        CategoryDTO updatedCategory = categoryService.updateCategory(categoryId, categoryDTO);
        return ResponseEntity.ok(updatedCategory);
    }

    // ==================== XÓA DANH MỤC ====================
    @DeleteMapping("/admin/categories/{categoryId}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('CATEGORIES_DELETE')")
    public ResponseEntity<CategoryDTO> deleteCategory(@PathVariable Long categoryId) {
        CategoryDTO deletedCategory = categoryService.deleteCategory(categoryId);
        return ResponseEntity.ok(deletedCategory);
    }
}
