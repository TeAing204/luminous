package com.luminous.api.service.interfaces;

import java.util.List;

public interface EmbeddingService {

    /**
     * Lấy vector embedding từ Gemini API cho 1 đoạn text
     */
    double[] embed(String text);

    /**
     * Batch embedding: gửi nhiều text cùng lúc (tiết kiệm API calls)
     */
    List<double[]> batchEmbed(List<String> texts);

    /**
     * Tính Cosine Similarity giữa 2 vectors (0.0 — 1.0)
     */
    double cosineSimilarity(double[] vectorA, double[] vectorB);
}
