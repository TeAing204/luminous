package com.luminous.api.service.impl;

import com.luminous.api.enums.OrderStatus;
import com.luminous.api.model.Order;
import com.luminous.api.payload.DashboardSummaryDTO;
import com.luminous.api.payload.DashboardSummaryDTO.*;
import com.luminous.api.repository.*;
import com.luminous.api.service.interfaces.DashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardServiceImpl implements DashboardService {

    @Autowired
    private OrderRepository orderRepository;
    @Autowired
    private OrderItemRepository orderItemRepository;
    @Autowired
    private ProductRepository productRepository;
    @Autowired
    private UserRepository userRepository;

    @Override
    public DashboardSummaryDTO getSummary(LocalDateTime from, LocalDateTime to) {

        // ── Kỳ trước (cùng độ dài) để tính tăng trưởng ──
        long durationSeconds = java.time.Duration.between(from, to).getSeconds();
        LocalDateTime prevFrom = from.minusSeconds(durationSeconds);
        LocalDateTime prevTo   = from;

        // ── Doanh thu ──
        BigDecimal revenue     = orderRepository.sumRevenueInPeriod(from, to);
        BigDecimal prevRevenue = orderRepository.sumRevenueInPeriod(prevFrom, prevTo);
        if (revenue == null) revenue = BigDecimal.ZERO;
        if (prevRevenue == null) prevRevenue = BigDecimal.ZERO;

        double revenueGrowth = 0;
        if (prevRevenue.compareTo(BigDecimal.ZERO) > 0) {
            revenueGrowth = revenue.subtract(prevRevenue)
                    .divide(prevRevenue, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .doubleValue();
        }

        // ── Đơn hàng ──
        long totalOrders  = orderRepository.countAllInPeriod(from, to);
        long prevOrders   = orderRepository.countAllInPeriod(prevFrom, prevTo);
        long ordersGrowth = totalOrders - prevOrders;

        long pendingOrders   = orderRepository.countByStatusAndPeriod(OrderStatus.PENDING, from, to);
        long completedOrders = orderRepository.countByStatusAndPeriod(OrderStatus.COMPLETED, from, to);
        long canceledOrders  = orderRepository.countByStatusAndPeriod(OrderStatus.CANCELED, from, to);

        // ── Phân bổ trạng thái (toàn thời gian) ──
        Map<String, Long> statusBreakdown = new LinkedHashMap<>();
        for (OrderStatus s : OrderStatus.values()) {
            statusBreakdown.put(s.name(), orderRepository.countByStatus(s));
        }

        // ── Khách hàng ──
        long totalCustomers = userRepository.countByRoleName("ROLE_USER");
        long newCustomers   = userRepository.countNewCustomersInPeriod("ROLE_USER", from, to);

        // ── Sản phẩm ──
        long totalProducts    = productRepository.countByDeletedAtIsNull();
        long lowStockProducts = productRepository.countProductsBelowStockThreshold(5);

        // ── Doanh thu theo ngày ──
        List<Object[]> byDayRaw = orderRepository.sumRevenueGroupByDay(from, to);
        List<RevenuePoint> revenueByDay = byDayRaw.stream().map(row -> RevenuePoint.builder()
                .label(row[0].toString())
                .revenue(new BigDecimal(row[1].toString()))
                .orders(((Number) row[2]).longValue())
                .build()).collect(Collectors.toList());

        // ── Doanh thu theo tháng ──
        List<Object[]> byMonthRaw = orderRepository.sumRevenueGroupByMonth(from, to);
        List<RevenuePoint> revenueByMonth = byMonthRaw.stream().map(row -> RevenuePoint.builder()
                .label("T" + row[1].toString())   // "T5", "T6"...
                .revenue(new BigDecimal(row[2].toString()))
                .orders(((Number) row[3]).longValue())
                .build()).collect(Collectors.toList());

        // ── Top 5 sản phẩm bán chạy ──
        List<Object[]> topRaw = orderItemRepository.findTopSellingProductsInPeriod(from, to, PageRequest.of(0, 5));
        List<TopProduct> topSellingProducts = topRaw.stream().map(row -> {
            Long pid = ((Number) row[0]).longValue();
            String pname = (String) row[1];
            long sold = ((Number) row[2]).longValue();
            BigDecimal rev = new BigDecimal(row[3].toString());

            // Lấy ảnh chính của sản phẩm
            String imageUrl = productRepository.findById(pid)
                    .map(p -> p.getImages().stream()
                            .filter(img -> Boolean.TRUE.equals(img.getIsMain()))
                            .findFirst()
                            .or(() -> p.getImages().stream().findFirst())
                            .map(img -> img.getImageUrl())
                            .orElse(null))
                    .orElse(null);

            return TopProduct.builder()
                    .productId(pid).name(pname).imageUrl(imageUrl)
                    .sold(sold).revenue(rev).build();
        }).collect(Collectors.toList());

        // ── 5 đơn hàng gần nhất ──
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
        List<Order> recentRaw = orderRepository.findRecentOrders(PageRequest.of(0, 5));
        List<RecentOrder> recentOrders = recentRaw.stream().map(o -> RecentOrder.builder()
                .orderId(o.getOrderId())
                .customerName(o.getUser() != null ? o.getUser().getName() : "Khách vãng lai")
                .customerEmail(o.getUser() != null ? o.getUser().getEmail() : "")
                .totalAmount(o.getTotalAmount())
                .status(o.getStatus().name())
                .createdAt(o.getCreatedAt() != null ? o.getCreatedAt().format(fmt) : "")
                .build()).collect(Collectors.toList());

        return DashboardSummaryDTO.builder()
                .totalRevenue(revenue)
                .revenueGrowthPercent(Math.round(revenueGrowth * 10.0) / 10.0)
                .totalOrders(totalOrders)
                .ordersGrowthCount(ordersGrowth)
                .totalCustomers(totalCustomers)
                .newCustomers(newCustomers)
                .pendingOrders(pendingOrders)
                .completedOrders(completedOrders)
                .canceledOrders(canceledOrders)
                .totalProducts(totalProducts)
                .lowStockProducts(lowStockProducts)
                .revenueByDay(revenueByDay)
                .revenueByMonth(revenueByMonth)
                .orderStatusBreakdown(statusBreakdown)
                .topSellingProducts(topSellingProducts)
                .recentOrders(recentOrders)
                .build();
    }

    @Override
    public List<com.luminous.api.payload.VariantSalesDTO> getTopVariants(
            LocalDateTime from, LocalDateTime to, int limit) {

        List<Object[]> rows = orderItemRepository.findTopSellingVariantsInPeriod(
                from, to, PageRequest.of(0, limit));

        List<com.luminous.api.payload.VariantSalesDTO> result = new ArrayList<>();
        for (Object[] row : rows) {
            com.luminous.api.payload.VariantSalesDTO dto = new com.luminous.api.payload.VariantSalesDTO();
            dto.setVariantId(row[0] != null ? ((Number) row[0]).longValue() : null);
            dto.setSku(row[1] != null ? row[1].toString() : "");
            dto.setProductName(row[2] != null ? row[2].toString() : "");
            dto.setProductId(row[3] != null ? ((Number) row[3]).longValue() : null);
            dto.setQuantitySold(row[4] != null ? ((Number) row[4]).longValue() : 0L);
            dto.setRevenue(row[5] != null ? new java.math.BigDecimal(row[5].toString()) : java.math.BigDecimal.ZERO);
            dto.setImageUrl(row[6] != null ? row[6].toString() : null);
            // variantLabel để trống — frontend có thể hiển thị SKU
            dto.setVariantLabel(dto.getSku());
            result.add(dto);
        }
        return result;
    }
}
