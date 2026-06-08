package com.luminous.api.service.interfaces;

import com.luminous.api.payload.ProductDTO;
import com.luminous.api.payload.response.PagedResponse;

import java.math.BigDecimal;
import java.util.List;

public interface ProductService {

    // CRUD
    ProductDTO createProduct(ProductDTO productDTO);
    ProductDTO getProductById(Long productId);
    PagedResponse<ProductDTO> getAllProducts(int pageNumber, int pageSize, String sortBy, String sortDir,
                                             String keyword, Long categoryId, Long brandId, String status,
                                             BigDecimal minPrice, BigDecimal maxPrice);
    ProductDTO updateProduct(Long productId, ProductDTO productDTO);

    // Soft Delete
    ProductDTO softDeleteProduct(Long productId);
    ProductDTO restoreProduct(Long productId);
    int softDeleteProducts(List<Long> ids);
    int restoreProducts(List<Long> ids);
    void permanentDeleteProduct(Long productId);

    // Thùng rác
    PagedResponse<ProductDTO> getDeletedProducts(int pageNumber, int pageSize);

    // Tìm kiếm & Lọc
    PagedResponse<ProductDTO> searchProducts(String keyword, int pageNumber, int pageSize);
    PagedResponse<ProductDTO> getProductsByCategory(Long categoryId, int pageNumber, int pageSize);
    PagedResponse<ProductDTO> getProductsByBrand(Long brandId, int pageNumber, int pageSize);

    // Homepage
    List<ProductDTO> getProductsByIds(List<Long> ids);
    List<ProductDTO> getBestSellingProducts(int limit);
    List<ProductDTO> getBestSellingProductsByCategory(Long categoryId, int limit);

    // Auto update status
    void updateProductStatusBasedOnStock(Long productId);
}
