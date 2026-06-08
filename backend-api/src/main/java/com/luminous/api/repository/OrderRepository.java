package com.luminous.api.repository;

import com.luminous.api.enums.OrderStatus;
import com.luminous.api.model.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByUserUserIdOrderByCreatedAtDesc(Long userId);
    Page<Order> findByStatus(OrderStatus status, Pageable pageable);

    @Query("SELECT o FROM Order o LEFT JOIN o.user u WHERE " +
           "CAST(o.orderId AS string) LIKE CONCAT('%', :keyword, '%') OR " +
           "LOWER(u.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<Order> searchOrders(@Param("keyword") String keyword, Pageable pageable);

    // ── Đếm đơn hàng theo trạng thái ──
    long countByStatus(OrderStatus status);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.status = :status AND o.createdAt BETWEEN :from AND :to")
    long countByStatusAndPeriod(@Param("status") OrderStatus status,
                                @Param("from") LocalDateTime from,
                                @Param("to") LocalDateTime to);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.createdAt BETWEEN :from AND :to AND o.status != com.luminous.api.enums.OrderStatus.CANCELED")
    long countOrdersInPeriod(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.createdAt BETWEEN :from AND :to")
    long countAllInPeriod(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    // ── Tổng doanh thu (chỉ đơn COMPLETED) ──
    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.status = com.luminous.api.enums.OrderStatus.COMPLETED AND o.createdAt BETWEEN :from AND :to")
    BigDecimal sumRevenueInPeriod(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    // ── Doanh thu theo ngày (native query vì GROUP BY date) ──
    @Query(value = "SELECT DATE(o.created_at) as day, COALESCE(SUM(o.total_amount), 0) as revenue, COUNT(o.order_id) as orders " +
                   "FROM orders o WHERE o.status = 'COMPLETED' AND o.created_at BETWEEN :from AND :to " +
                   "GROUP BY DATE(o.created_at) ORDER BY day ASC", nativeQuery = true)
    List<Object[]> sumRevenueGroupByDay(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    // ── Doanh thu theo tháng ──
    @Query(value = "SELECT YEAR(o.created_at) as yr, MONTH(o.created_at) as mo, " +
                   "COALESCE(SUM(o.total_amount), 0) as revenue, COUNT(o.order_id) as orders " +
                   "FROM orders o WHERE o.status = 'COMPLETED' AND o.created_at BETWEEN :from AND :to " +
                   "GROUP BY YEAR(o.created_at), MONTH(o.created_at) ORDER BY yr ASC, mo ASC", nativeQuery = true)
    List<Object[]> sumRevenueGroupByMonth(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    // ── 5 đơn hàng gần nhất ──
    @Query("SELECT o FROM Order o ORDER BY o.createdAt DESC")
    List<Order> findRecentOrders(Pageable pageable);
}
