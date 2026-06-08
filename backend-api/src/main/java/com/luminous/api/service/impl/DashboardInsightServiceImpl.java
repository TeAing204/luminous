package com.luminous.api.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.luminous.api.exception.APIException;
import com.luminous.api.payload.DashboardSummaryDTO;
import com.luminous.api.service.interfaces.DashboardInsightService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class DashboardInsightServiceImpl implements DashboardInsightService {

    private static final Logger log = LoggerFactory.getLogger(DashboardInsightServiceImpl.class);

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${app.gemini.api-key:}")
    private String apiKey;

    @Value("${app.gemini.model:gemini-2.5-flash}")
    private String model;

    // Simple cache: Key = Hash of DashboardSummaryDTO, Value = CacheEntry(insight, expireTime)
    private final Map<Integer, CacheEntry> insightCache = new ConcurrentHashMap<>();
    private static final long CACHE_DURATION_MINUTES = 10;

    public DashboardInsightServiceImpl(RestTemplate restTemplate, ObjectMapper objectMapper) {
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
    }

    private static class CacheEntry {
        String insight;
        LocalDateTime expireTime;

        CacheEntry(String insight, LocalDateTime expireTime) {
            this.insight = insight;
            this.expireTime = expireTime;
        }
    }

    @Override
    public String generateInsight(DashboardSummaryDTO summary) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new APIException("Chưa cấu hình Gemini API key! Vui lòng kiểm tra .env");
        }

        // Cache lookup
        int cacheKey = summary.hashCode();
        CacheEntry cached = insightCache.get(cacheKey);
        if (cached != null && LocalDateTime.now().isBefore(cached.expireTime)) {
            log.info("Trả về AI Insight từ Cache (Valid until: {})", cached.expireTime);
            return cached.insight;
        }

        String prompt = buildPrompt(summary);
        String insight = callGeminiAPI(prompt);

        // Save to cache
        insightCache.put(cacheKey, new CacheEntry(insight, LocalDateTime.now().plusMinutes(CACHE_DURATION_MINUTES)));
        
        // Dọn dẹp cache cũ (tùy chọn, để đơn giản ta clear nếu size > 100)
        if (insightCache.size() > 100) {
            insightCache.entrySet().removeIf(entry -> LocalDateTime.now().isAfter(entry.getValue().expireTime));
        }

        return insight;
    }

    private String buildPrompt(DashboardSummaryDTO s) {
        StringBuilder sb = new StringBuilder();
        sb.append("Bạn là một chuyên gia phân tích dữ liệu kinh doanh thương mại điện tử chuyên nghiệp tại Việt Nam.\n");
        sb.append("Dưới đây là số liệu tóm tắt kinh doanh trong kỳ của một cửa hàng mỹ phẩm:\n\n");

        sb.append(String.format("- Tổng doanh thu: %,.0f VNĐ (Tăng trưởng: %.1f%%)\n", s.getTotalRevenue(), s.getRevenueGrowthPercent()));
        sb.append(String.format("- Tổng số đơn hàng: %d (Tăng trưởng: %+d đơn)\n", s.getTotalOrders(), s.getOrdersGrowthCount()));
        sb.append(String.format("- Tổng khách hàng: %d (Có %d khách mới)\n", s.getTotalCustomers(), s.getNewCustomers()));
        sb.append(String.format("- Trạng thái đơn: Hoàn thành (%d), Đang chờ (%d), Đã hủy (%d)\n", 
                s.getCompletedOrders(), s.getPendingOrders(), s.getCanceledOrders()));
        sb.append(String.format("- Tổng sản phẩm: %d (Có %d sản phẩm sắp hết hàng)\n", s.getTotalProducts(), s.getLowStockProducts()));

        if (s.getTopSellingProducts() != null && !s.getTopSellingProducts().isEmpty()) {
            sb.append("- Top sản phẩm bán chạy nhất: \n");
            for (int i = 0; i < Math.min(3, s.getTopSellingProducts().size()); i++) {
                DashboardSummaryDTO.TopProduct p = s.getTopSellingProducts().get(i);
                sb.append(String.format("  %d. %s (Đã bán: %d)\n", i + 1, p.getName(), p.getSold()));
            }
        }

        sb.append("\nHãy đóng vai một Giám đốc phân tích kinh doanh (Business Analyst). Thay vì chỉ liệt kê lại các con số, hãy đưa ra một đoạn nhận xét sắc sảo (insight) về tình hình kinh doanh hiện tại. ");
        sb.append("Tập trung vào: 1. Đánh giá hiệu quả tổng thể (tốt/xấu và lý do chính), 2. Phân tích rủi ro (tỷ lệ hủy đơn, hàng tồn kho), 3. Đưa ra 1-2 hành động chiến lược cụ thể để cải thiện.\n");
        sb.append("Viết thành 1 đoạn văn liền mạch, ngắn gọn (tối đa 4-5 câu). Giọng văn chuyên nghiệp, đi thẳng vào vấn đề. CHÚ Ý: Phải đảm bảo viết trọn vẹn câu văn, không được bỏ lửng. TUYỆT ĐỐI KHÔNG dùng định dạng Markdown (như **, bullet points), hãy viết văn bản thuần tuý.");

        return sb.toString();
    }

    private String callGeminiAPI(String prompt) {
        String url = String.format(
                "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s",
                model, apiKey
        );

        try {
            Map<String, Object> textPart = Map.of("text", prompt);
            Map<String, Object> contentPart = Map.of("parts", List.of(textPart));
            Map<String, Object> generationConfig = Map.of(
                    "temperature", 0.7,
                    "maxOutputTokens", 1024
            );

            Map<String, Object> requestBody = Map.of(
                    "contents", List.of(contentPart),
                    "generationConfig", generationConfig
            );

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

            log.info("Gọi Gemini API để tạo AI Dashboard Insight...");
            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, entity, String.class);

            if (response.getStatusCode() != HttpStatus.OK || response.getBody() == null) {
                throw new APIException("Gemini API trả về lỗi: " + response.getStatusCode());
            }

            JsonNode root = objectMapper.readTree(response.getBody());
            JsonNode candidates = root.path("candidates");

            if (candidates.isEmpty() || candidates.isMissingNode()) {
                throw new APIException("Gemini API không trả về kết quả.");
            }

            String text = candidates.get(0).path("content").path("parts").get(0).path("text").asText();
            if (text == null || text.isBlank()) {
                throw new APIException("Gemini API trả về nội dung rỗng!");
            }

            return text.trim();

        } catch (Exception e) {
            log.error("Lỗi khi gọi Gemini API cho Insight: {}", e.getMessage());
            throw new APIException("Không thể tạo Phân tích AI lúc này: " + e.getMessage());
        }
    }
}
