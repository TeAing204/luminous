package com.luminous.api.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.luminous.api.service.interfaces.EmbeddingService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.List;

/**
 * Embedding Service — adapted from CV Screening project.
 * Sử dụng Gemini Embedding API để chuyển text thành vector.
 */
@Service
public class EmbeddingServiceImpl implements EmbeddingService {

    private static final Logger log = LoggerFactory.getLogger(EmbeddingServiceImpl.class);
    private static final int MAX_RETRIES = 2;
    private static final int MAX_TEXT_LENGTH = 8000;
    private static final int BATCH_CHUNK_SIZE = 50;

    @Value("${app.gemini.api-key:}")
    private String apiKey;

    @Value("${app.gemini.embedding-model:gemini-embedding-001}")
    private String embeddingModel;

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public EmbeddingServiceImpl(RestTemplate restTemplate, ObjectMapper objectMapper) {
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
    }

    // ==================== SINGLE EMBED ====================

    @Override
    public double[] embed(String text) {
        if (text == null || text.trim().isEmpty()) {
            return new double[0];
        }

        String safeText = truncateSmartly(text, MAX_TEXT_LENGTH);

        // Pattern giống hệt AIDescriptionServiceImpl: models/%s:embedContent
        String url = String.format(
                "https://generativelanguage.googleapis.com/v1beta/models/%s:embedContent?key=%s",
                embeddingModel, apiKey);

        // Build request body: model field cần prefix 'models/'
        String jsonPayload;
        try {
            jsonPayload = String.format(
                    "{\"model\": \"models/%s\", \"content\": {\"parts\": [{\"text\": %s}]}}",
                    embeddingModel,
                    objectMapper.writeValueAsString(safeText));
        } catch (Exception e) {
            throw new RuntimeException("Failed to build embedding payload", e);
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        for (int attempt = 0; attempt <= MAX_RETRIES; attempt++) {
            try {
                HttpEntity<String> entity = new HttpEntity<>(jsonPayload, headers);
                ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, entity, String.class);

                if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                    JsonNode root = objectMapper.readTree(response.getBody());
                    JsonNode valuesNode = root.path("embedding").path("values");

                    if (valuesNode.isArray() && valuesNode.size() > 0) {
                        double[] vector = new double[valuesNode.size()];
                        for (int i = 0; i < valuesNode.size(); i++) {
                            vector[i] = valuesNode.get(i).asDouble();
                        }
                        return vector;
                    }
                    throw new RuntimeException("Unexpected embedding response format");
                }

                int code = response.getStatusCode().value();
                if ((code == 429 || code >= 500) && attempt < MAX_RETRIES) {
                    long waitMs = (attempt + 1) * 3000L;
                    log.warn("Embedding API error (HTTP {}), retry {}/{} after {}ms", code, attempt + 1, MAX_RETRIES, waitMs);
                    Thread.sleep(waitMs);
                    continue;
                }

                throw new RuntimeException("Embedding API error: HTTP " + code);

            } catch (RuntimeException e) {
                throw e;
            } catch (Exception e) {
                if (attempt < MAX_RETRIES) {
                    log.warn("Network error on embedding (attempt {}): {}", attempt + 1, e.getMessage());
                    try { Thread.sleep((attempt + 1) * 3000L); } catch (InterruptedException ie) { Thread.currentThread().interrupt(); }
                    continue;
                }
                throw new RuntimeException("Network error calling embedding API", e);
            }
        }

        throw new RuntimeException("Embedding failed after all retries");
    }

    // ==================== BATCH EMBED ====================

    @Override
    public List<double[]> batchEmbed(List<String> texts) {
        if (texts == null || texts.isEmpty()) {
            return new ArrayList<>();
        }

        List<double[]> allVectors = new ArrayList<>();

        for (int chunkStart = 0; chunkStart < texts.size(); chunkStart += BATCH_CHUNK_SIZE) {
            int chunkEnd = Math.min(chunkStart + BATCH_CHUNK_SIZE, texts.size());
            List<String> chunk = texts.subList(chunkStart, chunkEnd);
            log.info("  Batch embedding chunk [{}-{}] / {} texts", chunkStart + 1, chunkEnd, texts.size());

            List<double[]> chunkVectors = batchEmbedChunk(chunk);
            allVectors.addAll(chunkVectors);

            // Nghỉ 1s giữa các chunk để tránh rate limit
            if (chunkEnd < texts.size()) {
                try { Thread.sleep(1000); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }
        }

        return allVectors;
    }

    private List<double[]> batchEmbedChunk(List<String> texts) {
        // Pattern giống AIDescriptionServiceImpl: models/%s:batchEmbedContents
        String url = String.format(
                "https://generativelanguage.googleapis.com/v1beta/models/%s:batchEmbedContents?key=%s",
                embeddingModel, apiKey);

        String jsonPayload = buildBatchPayload(texts);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        for (int attempt = 0; attempt <= MAX_RETRIES; attempt++) {
            try {
                HttpEntity<String> entity = new HttpEntity<>(jsonPayload, headers);
                ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, entity, String.class);

                if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                    JsonNode root = objectMapper.readTree(response.getBody());
                    JsonNode embeddingsArray = root.path("embeddings");

                    if (embeddingsArray.isArray() && embeddingsArray.size() == texts.size()) {
                        List<double[]> vectors = new ArrayList<>();
                        for (JsonNode embeddingNode : embeddingsArray) {
                            JsonNode valuesNode = embeddingNode.path("values");
                            double[] vector = new double[valuesNode.size()];
                            for (int i = 0; i < valuesNode.size(); i++) {
                                vector[i] = valuesNode.get(i).asDouble();
                            }
                            vectors.add(vector);
                        }
                        return vectors;
                    }

                    log.error("Batch embedding response size mismatch: expected={}, got={}",
                            texts.size(), embeddingsArray.size());
                    throw new RuntimeException("Batch embedding response size mismatch");
                }

                int code = response.getStatusCode().value();
                if ((code == 429 || code >= 500) && attempt < MAX_RETRIES) {
                    long waitMs = (attempt + 1) * 5000L;
                    log.warn("Batch Embedding API error (HTTP {}), retry {}/{} after {}ms",
                            code, attempt + 1, MAX_RETRIES, waitMs);
                    Thread.sleep(waitMs);
                    continue;
                }

                throw new RuntimeException("Batch embedding API error: HTTP " + code);

            } catch (RuntimeException e) {
                throw e;
            } catch (Exception e) {
                if (attempt < MAX_RETRIES) {
                    log.warn("Network error on batch embedding (attempt {}): {}", attempt + 1, e.getMessage());
                    try { Thread.sleep((attempt + 1) * 5000L); } catch (InterruptedException ie) { Thread.currentThread().interrupt(); }
                    continue;
                }
                throw new RuntimeException("Network error calling batch embedding API", e);
            }
        }

        throw new RuntimeException("Batch embedding failed after all retries");
    }

    private String buildBatchPayload(List<String> texts) {
        try {
            ObjectNode root = objectMapper.createObjectNode();
            ArrayNode requestsArray = root.putArray("requests");

            for (String text : texts) {
                String safeText = truncateSmartly(text != null ? text : "", MAX_TEXT_LENGTH);

                ObjectNode reqNode = requestsArray.addObject();
                // Request body model field cần có prefix 'models/'
                reqNode.put("model", "models/" + embeddingModel);

                ObjectNode contentNode = reqNode.putObject("content");
                ObjectNode partNode = contentNode.putArray("parts").addObject();
                partNode.put("text", safeText);
            }

            return objectMapper.writeValueAsString(root);
        } catch (Exception e) {
            throw new RuntimeException("Failed to build batch embedding payload", e);
        }
    }

    // ==================== COSINE SIMILARITY ====================

    @Override
    public double cosineSimilarity(double[] vectorA, double[] vectorB) {
        if (vectorA == null || vectorB == null || vectorA.length != vectorB.length || vectorA.length == 0) {
            return 0.0;
        }

        double dotProduct = 0.0;
        double normA = 0.0;
        double normB = 0.0;

        for (int i = 0; i < vectorA.length; i++) {
            dotProduct += vectorA[i] * vectorB[i];
            normA += vectorA[i] * vectorA[i];
            normB += vectorB[i] * vectorB[i];
        }

        if (normA == 0.0 || normB == 0.0) return 0.0;

        double similarity = dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
        return Math.max(0.0, Math.min(1.0, similarity));
    }

    // ==================== HELPER ====================

    private String truncateSmartly(String text, int maxLength) {
        if (text.length() <= maxLength) return text;

        String truncated = text.substring(0, maxLength);
        int lastPeriod = truncated.lastIndexOf('.');
        int lastNewline = truncated.lastIndexOf('\n');
        int cutPoint = Math.max(lastPeriod, lastNewline);

        if (cutPoint > maxLength * 0.7) {
            return truncated.substring(0, cutPoint + 1);
        }
        return truncated;
    }
}
