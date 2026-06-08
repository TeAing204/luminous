package com.luminous.api.controller;

import com.luminous.api.payload.DashboardSummaryDTO;
import com.luminous.api.service.interfaces.DashboardInsightService;
import com.luminous.api.service.interfaces.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/dashboard")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
public class DashboardController {

    private final DashboardService dashboardService;
    private final DashboardInsightService dashboardInsightService;

    /**
     * GET /api/admin/dashboard/summary?from=2026-01-01&to=2026-05-30
     *
     * Bộ lọc thời gian mặc định: 30 ngày gần nhất.
     * Nếu chỉ truyền from → to = hôm nay.
     * Nếu không truyền gì → 30 ngày gần nhất.
     */
    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryDTO> getSummary(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {

        LocalDateTime toDateTime   = (to   != null) ? to.atTime(23, 59, 59)   : LocalDateTime.now();
        LocalDateTime fromDateTime = (from != null) ? from.atStartOfDay()      : toDateTime.minusDays(30);

        DashboardSummaryDTO summary = dashboardService.getSummary(fromDateTime, toDateTime);
        return ResponseEntity.ok(summary);
    }

    /**
     * POST /api/admin/dashboard/ai-insight
     * Gọi sau khi đã load summary trên client để lấy AI Insight text
     */
    @PostMapping("/ai-insight")
    public ResponseEntity<Map<String, String>> getAiInsight(@RequestBody DashboardSummaryDTO summaryDTO) {
        String insight = dashboardInsightService.generateInsight(summaryDTO);
        return ResponseEntity.ok(Map.of("insight", insight));
    }

    /**
     * GET /api/admin/dashboard/top-variants?from=2026-01-01&to=2026-06-06&limit=10
     */
    @GetMapping("/top-variants")
    public ResponseEntity<java.util.List<com.luminous.api.payload.VariantSalesDTO>> getTopVariants(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) java.time.LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) java.time.LocalDate to,
            @RequestParam(defaultValue = "10") int limit) {

        LocalDateTime toDateTime   = (to   != null) ? to.atTime(23, 59, 59)   : LocalDateTime.now();
        LocalDateTime fromDateTime = (from != null) ? from.atStartOfDay()      : toDateTime.minusDays(30);

        return ResponseEntity.ok(dashboardService.getTopVariants(fromDateTime, toDateTime, limit));
    }
}

