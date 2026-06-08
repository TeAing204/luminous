package com.luminous.api.payload;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardSummaryDTO {

    // ── KPI Tổng quan ──────────────────────────────────────
    private BigDecimal totalRevenue;
    private double revenueGrowthPercent;   // % so với kỳ trước

    private long totalOrders;
    private long ordersGrowthCount;        // số đơn tăng so với kỳ trước

    private long totalCustomers;
    private long newCustomers;             // khách hàng mới trong kỳ

    private long pendingOrders;
    private long completedOrders;
    private long canceledOrders;

    private long totalProducts;
    private long lowStockProducts;         // tồn kho <= 5

    // ── Biểu đồ doanh thu theo ngày (30 ngày gần nhất) ─────
    private List<RevenuePoint> revenueByDay;

    // ── Biểu đồ doanh thu theo tháng (12 tháng) ────────────
    private List<RevenuePoint> revenueByMonth;

    // ── Phân bổ trạng thái đơn hàng ────────────────────────
    private Map<String, Long> orderStatusBreakdown;

    // ── Top 5 sản phẩm bán chạy ────────────────────────────
    private List<TopProduct> topSellingProducts;

    // ── 5 đơn hàng gần nhất ────────────────────────────────
    private List<RecentOrder> recentOrders;

    // ─────────────── Inner DTOs ────────────────────────────

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RevenuePoint {
        private String label;          // "2026-05-01" hoặc "Tháng 5"
        private BigDecimal revenue;
        private long orders;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TopProduct {
        private Long productId;
        private String name;
        private String imageUrl;
        private long sold;
        private BigDecimal revenue;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecentOrder {
        private Long orderId;
        private String customerName;
        private String customerEmail;
        private BigDecimal totalAmount;
        private String status;
        private String createdAt;
    }
}
