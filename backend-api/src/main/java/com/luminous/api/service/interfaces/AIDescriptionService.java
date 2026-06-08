package com.luminous.api.service.interfaces;

import com.luminous.api.payload.request.AIDescriptionRequest;
import com.luminous.api.payload.response.AIDescriptionResponse;

public interface AIDescriptionService {

    /**
     * Sinh mô tả sản phẩm tự động bằng AI (Google Gemini).
     * Trả về cả mô tả ngắn (text thuần) và mô tả chi tiết (HTML rich-text).
     */
    AIDescriptionResponse generateDescription(AIDescriptionRequest request);
}
