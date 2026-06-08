package com.luminous.api.repository;

import com.luminous.api.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import com.luminous.api.enums.ReviewStatus;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByProductProductId(Long productId);
    List<Review> findByUserUserId(Long userId);

    Page<Review> findByProductProductIdAndStatus(Long productId, ReviewStatus status, Pageable pageable);

    @Query("SELECT r FROM Review r WHERE r.product.productId = :productId AND r.status = :status AND (:rating IS NULL OR r.rating = :rating)")
    Page<Review> findByProductIdAndStatusAndRating(
        @Param("productId") Long productId,
        @Param("status") ReviewStatus status,
        @Param("rating") Integer rating,
        Pageable pageable
    );

    @Query("SELECT r.rating, COUNT(r) FROM Review r WHERE r.product.productId = :productId AND r.status = 'APPROVED' GROUP BY r.rating")
    List<Object[]> getRatingDistribution(@Param("productId") Long productId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.product.productId = :productId AND r.status = 'APPROVED'")
    Double getAverageRating(@Param("productId") Long productId);

    @Query("SELECT COUNT(r) FROM Review r WHERE r.product.productId = :productId AND r.status = 'APPROVED'")
    Long getTotalReviews(@Param("productId") Long productId);

    Page<Review> findByStatus(ReviewStatus status, Pageable pageable);

    /**
     * Kiểm tra user đã mua và nhận hàng thành công sản phẩm này chưa.
     * Dùng 1 JPQL query thay vì load toàn bộ orders (tránh N+1 problem).
     */
    @Query("""
            SELECT COUNT(oi) > 0
            FROM OrderItem oi
            JOIN oi.order o
            WHERE o.user.userId = :userId
              AND oi.productVariant.product.productId = :productId
              AND o.status = com.luminous.api.enums.OrderStatus.COMPLETED
            """)
    boolean hasUserPurchasedProduct(Long userId, Long productId);
}

