package com.luminous.api.service.interfaces;

import com.luminous.api.payload.DashboardSummaryDTO;

public interface DashboardInsightService {
    /**
     * Sinh ra nhận xét thông minh (Insight) từ dữ liệu thống kê của Dashboard thông qua Gemini AI
     */
    String generateInsight(DashboardSummaryDTO summary);
}
