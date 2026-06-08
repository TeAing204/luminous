package com.luminous.api.payload.response;

import com.luminous.api.payload.ProductDTO;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ImageSearchResponse {

    private String aiDescription;         // Mô tả AI về ảnh upload: "Đây là son môi dạng thỏi..."
    private int totalResults;
    private List<ImageSearchItem> results;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ImageSearchItem {
        private ProductDTO product;
        private Double similarityScore;   // 0.0 — 1.0
    }
}
