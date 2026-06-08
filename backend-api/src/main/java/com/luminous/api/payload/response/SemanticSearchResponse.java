package com.luminous.api.payload.response;

import com.luminous.api.payload.ProductDTO;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SemanticSearchResponse {

    /** Query text gốc mà user nhập */
    private String query;

    /** Số kết quả trả về */
    private int totalResults;

    /** Danh sách sản phẩm phù hợp kèm điểm tương đồng */
    private List<SemanticSearchItem> results;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SemanticSearchItem {
        private ProductDTO product;
        /** Cosine similarity score (0.0 — 1.0) */
        private double similarityScore;
    }
}
