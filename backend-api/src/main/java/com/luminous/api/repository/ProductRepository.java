package com.luminous.api.repository;

import com.luminous.api.enums.ProductStatus;
import com.luminous.api.model.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    Optional<Product> findBySlug(String slug);

    // Tìm sản phẩm chưa bị xóa mềm
    Page<Product> findByDeletedAtIsNull(Pageable pageable);

    // Tìm sản phẩm đã xóa mềm (thùng rác)
    Page<Product> findByDeletedAtIsNotNull(Pageable pageable);

    // Tìm theo category (chưa xóa)
    Page<Product> findByCategoryCategoryIdAndDeletedAtIsNull(Long categoryId, Pageable pageable);

    // Tìm theo brand (chưa xóa)
    Page<Product> findByBrandBrandIdAndDeletedAtIsNull(Long brandId, Pageable pageable);

    // Tìm kiếm theo tên/mô tả (có dấu) và slug (không dấu) — hỗ trợ tìm cả có dấu lẫn không dấu
    @Query("SELECT p FROM Product p WHERE p.deletedAt IS NULL AND (LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(p.slug) LIKE LOWER(CONCAT('%', :normalizedKeyword, '%')))")
    Page<Product> searchProducts(@Param("keyword") String keyword, @Param("normalizedKeyword") String normalizedKeyword, Pageable pageable);

    // Xóa mềm hàng loạt
    @Modifying
    @Query("UPDATE Product p SET p.deletedAt = CURRENT_TIMESTAMP WHERE p.productId IN :ids AND p.deletedAt IS NULL")
    int softDeleteByIds(@Param("ids") List<Long> ids);

    // Khôi phục hàng loạt
    @Modifying
    @Query("UPDATE Product p SET p.deletedAt = NULL WHERE p.productId IN :ids AND p.deletedAt IS NOT NULL")
    int restoreByIds(@Param("ids") List<Long> ids);

    // Đếm sản phẩm chưa xóa
    long countByDeletedAtIsNull();

    // Đếm sản phẩm trong thùng rác
    long countByDeletedAtIsNotNull();

    // Tìm kiếm tổng hợp: keyword + categoryId + brandId + status + minPrice + maxPrice (tất cả optional)
    // :keyword   → tìm theo tên/mô tả (giữ nguyên dấu)
    // :normalizedKeyword → tìm theo slug (bỏ dấu, đã normalize tại Java)
    @Query("SELECT p FROM Product p WHERE p.deletedAt IS NULL" +
            " AND (:keyword IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(p.slug) LIKE LOWER(CONCAT('%', :normalizedKeyword, '%')))" +
            " AND (:categoryId IS NULL OR p.category.categoryId = :categoryId)" +
            " AND (:brandId IS NULL OR p.brand.brandId = :brandId)" +
            " AND (:status IS NULL OR p.status = :status)" +
            " AND (:minPrice IS NULL OR COALESCE(p.salePrice, p.price) >= :minPrice)" +
            " AND (:maxPrice IS NULL OR COALESCE(p.salePrice, p.price) <= :maxPrice)")
    Page<Product> findByFilters(
            @Param("keyword") String keyword,
            @Param("normalizedKeyword") String normalizedKeyword,
            @Param("categoryId") Long categoryId,
            @Param("brandId") Long brandId,
            @Param("status") ProductStatus status,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            Pageable pageable);

    // ── Thống kê: đếm sản phẩm có tổng tồn kho <= ngưỡng (chưa xóa) ──
    @Query(value = "SELECT COUNT(*) FROM (" +
                   "SELECT p.product_id FROM products p " +
                   "LEFT JOIN product_variants pv ON pv.product_id = p.product_id " +
                   "WHERE p.deleted_at IS NULL " +
                   "GROUP BY p.product_id " +
                   "HAVING COALESCE(SUM(pv.stock_quantity), 0) <= :threshold) AS t",
           nativeQuery = true)
    long countProductsBelowStockThreshold(@Param("threshold") int threshold);
}

