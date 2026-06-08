package com.luminous.api.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.luminous.api.exception.APIException;
import com.luminous.api.payload.request.AIDescriptionRequest;
import com.luminous.api.payload.response.AIDescriptionResponse;
import com.luminous.api.service.interfaces.AIDescriptionService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.text.NumberFormat;
import java.util.*;

@Service
public class AIDescriptionServiceImpl implements AIDescriptionService {

    private static final Logger log = LoggerFactory.getLogger(AIDescriptionServiceImpl.class);

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${app.gemini.api-key:}")
    private String apiKey;

    @Value("${app.gemini.model:gemini-2.5-flash}")
    private String model;

    public AIDescriptionServiceImpl(RestTemplate restTemplate, ObjectMapper objectMapper) {
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
    }

    @Override
    public AIDescriptionResponse generateDescription(AIDescriptionRequest request) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new APIException("Chưa cấu hình Gemini API key! Vui lòng thêm GEMINI_API_KEY vào file .env");
        }

        String prompt = buildPrompt(request);
        String responseText = callGeminiAPI(prompt);
        return parseResponse(responseText);
    }

    // ==================== XÂY DỰNG PROMPT ====================
    private String buildPrompt(AIDescriptionRequest request) {
        StringBuilder sb = new StringBuilder();
        sb.append("Bạn là chuyên gia viết mô tả sản phẩm mỹ phẩm chuyên nghiệp tại Việt Nam. ");
        sb.append("Hãy viết mô tả hấp dẫn, chuyên nghiệp, giọng văn sang trọng và thân thiện cho sản phẩm sau:\n\n");

        sb.append("- Tên sản phẩm: ").append(request.getProductName()).append("\n");

        if (request.getCategoryName() != null && !request.getCategoryName().isBlank()) {
            sb.append("- Danh mục: ").append(request.getCategoryName()).append("\n");
        }
        if (request.getBrandName() != null && !request.getBrandName().isBlank()) {
            sb.append("- Thương hiệu: ").append(request.getBrandName()).append("\n");
        }
        if (request.getPrice() != null) {
            NumberFormat nf = NumberFormat.getInstance(new Locale("vi", "VN"));
            sb.append("- Giá: ").append(nf.format(request.getPrice())).append(" VNĐ\n");
        }

        sb.append("\n");
        sb.append("YÊU CẦU: Trả về ĐÚNG JSON (không có markdown code block) với 2 trường:\n\n");

        sb.append("1. \"shortDescription\": Mô tả ngắn gọn, hấp dẫn, tối đa 250 ký tự. ");
        sb.append("Text thuần, KHÔNG có HTML. Nêu bật điểm nổi bật nhất của sản phẩm.\n\n");

        sb.append("2. \"fullDescription\": Mô tả chi tiết dạng HTML bao gồm:\n");
        sb.append("   - Đoạn giới thiệu tổng quan (1-2 đoạn văn với thẻ <p>)\n");
        sb.append("   - Thành phần nổi bật (danh sách <ul><li>)\n");
        sb.append("   - Công dụng chính (danh sách <ul><li>)\n");
        sb.append("   - Hướng dẫn sử dụng (đoạn văn <p> hoặc danh sách)\n");
        sb.append("   - Lưu ý khi sử dụng (đoạn văn <p>)\n");
        sb.append("   Sử dụng các thẻ HTML: <h3>, <p>, <ul>, <li>, <strong>, <em>. ");
        sb.append("KHÔNG sử dụng <h1>, <h2>, <html>, <body>, <head>. ");
        sb.append("Nội dung phải bằng tiếng Việt, phong cách chuyên nghiệp cho ngành mỹ phẩm.\n\n");

        sb.append("CHỈ trả về JSON thuần, KHÔNG bao bọc trong markdown code block (```json ... ```).");

        return sb.toString();
    }

    // ==================== GỌI GEMINI API ====================
    private String callGeminiAPI(String prompt) {
        String url = String.format(
                "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s",
                model, apiKey
        );

        try {
            // Xây dựng request body theo Gemini API format
            Map<String, Object> textPart = Map.of("text", prompt);
            Map<String, Object> contentPart = Map.of("parts", List.of(textPart));
            Map<String, Object> generationConfig = Map.of(
                    "temperature", 0.8,
                    "maxOutputTokens", 4096,
                    "responseMimeType", "application/json"
            );

            Map<String, Object> requestBody = Map.of(
                    "contents", List.of(contentPart),
                    "generationConfig", generationConfig
            );

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

            log.info("Gọi Gemini API model={} cho sản phẩm...", model);
            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, entity, String.class);

            if (response.getStatusCode() != HttpStatus.OK || response.getBody() == null) {
                throw new APIException("Gemini API trả về lỗi: " + response.getStatusCode());
            }

            // Parse Gemini response: candidates[0].content.parts[0].text
            JsonNode root = objectMapper.readTree(response.getBody());
            JsonNode candidates = root.path("candidates");

            if (candidates.isEmpty() || candidates.isMissingNode()) {
                throw new APIException("Gemini API không trả về kết quả. Vui lòng thử lại!");
            }

            String text = candidates.get(0)
                    .path("content")
                    .path("parts")
                    .get(0)
                    .path("text")
                    .asText();

            if (text == null || text.isBlank()) {
                throw new APIException("Gemini API trả về nội dung rỗng!");
            }

            log.info("Gemini API response nhận thành công, length={}", text.length());
            return text;

        } catch (APIException e) {
            throw e;
        } catch (Exception e) {
            log.error("Lỗi khi gọi Gemini API: {}", e.getMessage(), e);
            throw new APIException("Không thể kết nối Gemini AI: " + e.getMessage());
        }
    }

    // ==================== PARSE RESPONSE ====================
    private AIDescriptionResponse parseResponse(String responseText) {
        try {
            // Loại bỏ markdown code block nếu Gemini vẫn trả về
            String cleaned = responseText.trim();
            if (cleaned.startsWith("```json")) {
                cleaned = cleaned.substring(7);
            } else if (cleaned.startsWith("```")) {
                cleaned = cleaned.substring(3);
            }
            if (cleaned.endsWith("```")) {
                cleaned = cleaned.substring(0, cleaned.length() - 3);
            }
            cleaned = cleaned.trim();

            JsonNode json = objectMapper.readTree(cleaned);

            String shortDesc = json.has("shortDescription")
                    ? json.get("shortDescription").asText("")
                    : "";
            String fullDesc = json.has("fullDescription")
                    ? json.get("fullDescription").asText("")
                    : "";

            if (shortDesc.isBlank() && fullDesc.isBlank()) {
                throw new APIException("AI không sinh được mô tả hợp lệ. Vui lòng thử lại!");
            }

            // Giới hạn shortDescription tối đa 500 ký tự (theo DB constraint)
            if (shortDesc.length() > 500) {
                shortDesc = shortDesc.substring(0, 497) + "...";
            }

            return new AIDescriptionResponse(shortDesc, fullDesc);

        } catch (APIException e) {
            throw e;
        } catch (Exception e) {
            log.error("Lỗi parse AI response: {}", e.getMessage());
            log.debug("Raw response: {}", responseText);
            throw new APIException("Không thể xử lý phản hồi từ AI. Vui lòng thử lại!");
        }
    }
}
