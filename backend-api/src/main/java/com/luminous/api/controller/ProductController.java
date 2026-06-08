package com.luminous.api.controller;

import com.luminous.api.config.AppConstants;
import com.luminous.api.payload.ProductDTO;
import com.luminous.api.payload.MessageResponse;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.service.interfaces.ProductService;
import com.luminous.api.service.interfaces.StoreSettingService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

import com.luminous.api.annotation.LogActivity;
import com.luminous.api.payload.request.AIDescriptionRequest;
import com.luminous.api.payload.response.AIDescriptionResponse;
import com.luminous.api.payload.response.ImageSearchResponse;
import com.luminous.api.service.interfaces.ImageSearchService;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api")
public class ProductController {

    @Autowired
    private ProductService productService;

    @Autowired
    private StoreSettingService storeSettingService;

    @Autowired
    private com.luminous.api.service.interfaces.AIDescriptionService aiDescriptionService;

    @Autowired
    private ImageSearchService imageSearchService;

    // ==================== PUBLIC ENDPOINTS ====================

    @GetMapping("/public/products")
    public ResponseEntity<PagedResponse<ProductDTO>> getAllProducts(
            @RequestParam(name = "pageNumber", defaultValue = AppConstants.PAGE_NUMBER) int pageNumber,
            @RequestParam(name = "pageSize", defaultValue = AppConstants.PAGE_SIZE) int pageSize,
            @RequestParam(name = "sortBy", defaultValue = AppConstants.SORT_PRODUCTS_BY) String sortBy,
            @RequestParam(name = "sortDir", defaultValue = AppConstants.SORT_DIR) String sortDir,
            @RequestParam(name = "keyword", required = false) String keyword,
            @RequestParam(name = "categoryId", required = false) Long categoryId,
            @RequestParam(name = "brandId", required = false) Long brandId,
            @RequestParam(name = "status", required = false) String status,
            @RequestParam(name = "minPrice", required = false) BigDecimal minPrice,
            @RequestParam(name = "maxPrice", required = false) BigDecimal maxPrice) {

        PagedResponse<ProductDTO> response = productService.getAllProducts(
                pageNumber, pageSize, sortBy, sortDir, keyword, categoryId, brandId, status, minPrice, maxPrice);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/public/products/{productId}")
    public ResponseEntity<ProductDTO> getProductById(@PathVariable Long productId) {
        ProductDTO product = productService.getProductById(productId);
        return ResponseEntity.ok(product);
    }

    @GetMapping("/public/products/featured")
    public ResponseEntity<List<ProductDTO>> getFeaturedProducts() {
        String featuredIds = storeSettingService.getStoreSetting().getFeaturedProductIds();
        if (featuredIds == null || featuredIds.isBlank()) {
            return ResponseEntity.ok(Collections.emptyList());
        }
        List<Long> ids = Arrays.stream(featuredIds.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(Long::parseLong)
                .collect(Collectors.toList());
        return ResponseEntity.ok(productService.getProductsByIds(ids));
    }

    @GetMapping("/public/products/best-sellers")
    public ResponseEntity<List<ProductDTO>> getBestSellers(
            @RequestParam(name = "limit", defaultValue = "8") int limit) {
        return ResponseEntity.ok(productService.getBestSellingProducts(limit));
    }

    @GetMapping("/public/products/best-sellers/category/{categoryId}")
    public ResponseEntity<List<ProductDTO>> getBestSellersByCategory(
            @PathVariable Long categoryId,
            @RequestParam(name = "limit", defaultValue = "3") int limit) {
        return ResponseEntity.ok(productService.getBestSellingProductsByCategory(categoryId, limit));
    }

    // ==================== IMAGE SEARCH ====================

    @PostMapping("/public/products/search-by-image")
    public ResponseEntity<ImageSearchResponse> searchByImage(
            @RequestParam("image") MultipartFile image,
            @RequestParam(value = "topK", defaultValue = "8") int topK) {
        return ResponseEntity.ok(imageSearchService.searchByImage(image, topK));
    }

    // ==================== SEMANTIC TEXT SEARCH ====================

    @GetMapping("/public/products/semantic-search")
    public ResponseEntity<com.luminous.api.payload.response.SemanticSearchResponse> semanticSearch(
            @RequestParam("q") String query,
            @RequestParam(value = "topK", defaultValue = "8") int topK) {
        return ResponseEntity.ok(imageSearchService.searchByText(query, topK));
    }

    // ==================== AI PRODUCT RECOMMENDATION ====================

    @GetMapping("/public/products/{id}/related")
    public ResponseEntity<java.util.List<com.luminous.api.payload.ProductDTO>> getRelatedProducts(
            @PathVariable("id") Long productId,
            @RequestParam(value = "topK", defaultValue = "6") int topK) {
        return ResponseEntity.ok(imageSearchService.getRelatedProducts(productId, topK));
    }

    @PostMapping("/admin/products/index-embeddings")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MessageResponse> indexAllProducts() {
        imageSearchService.indexAllProducts();
        return ResponseEntity.ok(new MessageResponse("Đã bắt đầu index embedding cho tất cả sản phẩm!"));
    }

    @DeleteMapping("/admin/products/clear-embeddings")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MessageResponse> clearAllEmbeddings() {
        imageSearchService.clearAllEmbeddings();
        return ResponseEntity.ok(new MessageResponse("Đã xóa toàn bộ embeddings! Gọi index-embeddings để index lại."));
    }

    // ==================== ADMIN ENDPOINTS ====================

    @PostMapping("/admin/products/generate-description")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('PRODUCTS_CREATE', 'PRODUCTS_UPDATE')")
    public ResponseEntity<AIDescriptionResponse> generateDescription(
            @Valid @RequestBody AIDescriptionRequest request) {
        return ResponseEntity.ok(aiDescriptionService.generateDescription(request));
    }

    @PostMapping("/admin/products")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('PRODUCTS_CREATE')")
    @LogActivity(action = "CREATE", entity = "Product")
    public ResponseEntity<ProductDTO> createProduct(@Valid @RequestBody ProductDTO productDTO) {
        ProductDTO savedProduct = productService.createProduct(productDTO);
        return new ResponseEntity<>(savedProduct, HttpStatus.CREATED);
    }

    @PutMapping("/admin/products/{productId}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('PRODUCTS_UPDATE')")
    @LogActivity(action = "UPDATE", entity = "Product")
    public ResponseEntity<ProductDTO> updateProduct(@PathVariable Long productId,
                                                     @Valid @RequestBody ProductDTO productDTO) {
        ProductDTO updatedProduct = productService.updateProduct(productId, productDTO);
        return ResponseEntity.ok(updatedProduct);
    }

    // ==================== SOFT DELETE ====================

    @PatchMapping("/admin/products/{productId}/soft-delete")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('PRODUCTS_DELETE')")
    @LogActivity(action = "SOFT_DELETE", entity = "Product")
    public ResponseEntity<ProductDTO> softDeleteProduct(@PathVariable Long productId) {
        return ResponseEntity.ok(productService.softDeleteProduct(productId));
    }

    @PatchMapping("/admin/products/{productId}/restore")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('PRODUCTS_UPDATE')")
    public ResponseEntity<ProductDTO> restoreProduct(@PathVariable Long productId) {
        return ResponseEntity.ok(productService.restoreProduct(productId));
    }

    // ==================== BATCH OPERATIONS ====================

    @PostMapping("/admin/products/batch-delete")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('PRODUCTS_DELETE')")
    public ResponseEntity<MessageResponse> batchDelete(@RequestBody List<Long> ids) {
        int count = productService.softDeleteProducts(ids);
        return ResponseEntity.ok(new MessageResponse("Đã chuyển " + count + " sản phẩm vào thùng rác!"));
    }

    @PostMapping("/admin/products/batch-restore")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('PRODUCTS_UPDATE')")
    public ResponseEntity<MessageResponse> batchRestore(@RequestBody List<Long> ids) {
        int count = productService.restoreProducts(ids);
        return ResponseEntity.ok(new MessageResponse("Đã khôi phục " + count + " sản phẩm!"));
    }

    @DeleteMapping("/admin/products/{productId}/permanent")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MessageResponse> permanentDelete(@PathVariable Long productId) {
        productService.permanentDeleteProduct(productId);
        return ResponseEntity.ok(new MessageResponse("Đã xóa vĩnh viễn sản phẩm!"));
    }

    // ==================== TRASH ====================

    @GetMapping("/admin/products/trash")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('PRODUCTS_DELETE')")
    public ResponseEntity<PagedResponse<ProductDTO>> getTrashProducts(
            @RequestParam(name = "pageNumber", defaultValue = AppConstants.PAGE_NUMBER) int pageNumber,
            @RequestParam(name = "pageSize", defaultValue = AppConstants.PAGE_SIZE) int pageSize) {
        return ResponseEntity.ok(productService.getDeletedProducts(pageNumber, pageSize));
    }

    // ==================== SEARCH & FILTER ====================

    @GetMapping("/public/products/search")
    public ResponseEntity<PagedResponse<ProductDTO>> searchProducts(
            @RequestParam String keyword,
            @RequestParam(name = "pageNumber", defaultValue = AppConstants.PAGE_NUMBER) int pageNumber,
            @RequestParam(name = "pageSize", defaultValue = AppConstants.PAGE_SIZE) int pageSize) {
        return ResponseEntity.ok(productService.searchProducts(keyword, pageNumber, pageSize));
    }

    @GetMapping("/public/products/category/{categoryId}")
    public ResponseEntity<PagedResponse<ProductDTO>> getProductsByCategory(
            @PathVariable Long categoryId,
            @RequestParam(name = "pageNumber", defaultValue = AppConstants.PAGE_NUMBER) int pageNumber,
            @RequestParam(name = "pageSize", defaultValue = AppConstants.PAGE_SIZE) int pageSize) {
        return ResponseEntity.ok(productService.getProductsByCategory(categoryId, pageNumber, pageSize));
    }

    @GetMapping("/public/products/brand/{brandId}")
    public ResponseEntity<PagedResponse<ProductDTO>> getProductsByBrand(
            @PathVariable Long brandId,
            @RequestParam(name = "pageNumber", defaultValue = AppConstants.PAGE_NUMBER) int pageNumber,
            @RequestParam(name = "pageSize", defaultValue = AppConstants.PAGE_SIZE) int pageSize) {
        return ResponseEntity.ok(productService.getProductsByBrand(brandId, pageNumber, pageSize));
    }
}
