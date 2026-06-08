package com.luminous.api.repository;

import com.luminous.api.model.Cart;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface CartRepository extends JpaRepository<Cart, Long> {
    Optional<Cart> findByUserUserId(Long userId);

    /**
     * Tìm giỏ hàng bỏ dở:
     * - Có ít nhất 1 sản phẩm
     * - Không cập nhật trong 24h (updatedAt < cutoff)
     * - Chưa gửi email nhắc trong 24h (lastAbandonedEmailSentAt IS NULL hoặc < cutoff)
     * - Có user (không phải guest)
     */
    @Query("SELECT c FROM Cart c WHERE SIZE(c.cartItems) > 0 " +
           "AND c.updatedAt IS NOT NULL AND c.updatedAt < :cutoff " +
           "AND c.user IS NOT NULL " +
           "AND (c.lastAbandonedEmailSentAt IS NULL OR c.lastAbandonedEmailSentAt < :cutoff)")
    List<Cart> findAbandonedCarts(@Param("cutoff") LocalDateTime cutoff);
}
