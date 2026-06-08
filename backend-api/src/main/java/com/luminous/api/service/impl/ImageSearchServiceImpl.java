package com.luminous.api.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.luminous.api.enums.ProductStatus;
import com.luminous.api.exception.APIException;
import com.luminous.api.model.Product;
import com.luminous.api.model.ProductEmbedding;
import com.luminous.api.payload.ProductDTO;
import com.luminous.api.payload.ProductImageDTO;
import com.luminous.api.payload.response.ImageSearchResponse;
import com.luminous.api.payload.response.SemanticSearchResponse;
import com.luminous.api.repository.ProductEmbeddingRepository;
import com.luminous.api.repository.ProductRepository;
import com.luminous.api.service.interfaces.EmbeddingService;
import com.luminous.api.service.interfaces.ImageSearchService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ImageSearchServiceImpl implements ImageSearchService {

    private static final Logger log = LoggerFactory.getLogger(ImageSearchServiceImpl.class);

    @Value("${app.gemini.api-key:}")
    private String apiKey;

    @Value("${app.gemini.model:gemini-2.5-flash}")
    private String visionModel;

    @Autowired
    private RestTemplate restTemplate;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private EmbeddingService embeddingService;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ProductEmbeddingRepository embeddingRepository;

    // ==================== GEMINI VISION: PHÂN TÍCH ẢNH ====================

    @Override
    public String analyzeImage(byte[] imageBytes, String mimeType) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new APIException("Chưa cấu hình Gemini API key!");
        }

        String url = String.format(
                "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s",
                visionModel, apiKey);

        try {
            // Encode ảnh thành base64
            String base64Image = Base64.getEncoder().encodeToString(imageBytes);

            // Build multimodal request: image + text prompt
            Map<String, Object> imagePart = Map.of(
                    "inline_data", Map.of(
                            "mime_type", mimeType,
                            "data", base64Image
                    )
            );

            Map<String, Object> textPart = Map.of(
                    "text", buildVisionPrompt()
            );

            Map<String, Object> content = Map.of(
                    "parts", List.of(imagePart, textPart)
            );

            Map<String, Object> generationConfig = Map.of(
                    "temperature", 0.3,
                    "maxOutputTokens", 1024
            );

            Map<String, Object> requestBody = Map.of(
                    "contents", List.of(content),
                    "generationConfig", generationConfig
            );

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

            log.info("Gọi Gemini Vision API để phân tích ảnh...");
            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, entity, String.class);

            if (response.getStatusCode() != HttpStatus.OK || response.getBody() == null) {
                throw new APIException("Gemini Vision API lỗi: " + response.getStatusCode());
            }

            // Parse response
            JsonNode root = objectMapper.readTree(response.getBody());
            JsonNode candidates = root.path("candidates");

            if (candidates.isEmpty() || candidates.isMissingNode()) {
                throw new APIException("Gemini Vision không trả về kết quả!");
            }

            String text = candidates.get(0)
                    .path("content")
                    .path("parts")
                    .get(0)
                    .path("text")
                    .asText();

            log.info("Gemini Vision phân tích thành công, length={}", text.length());
            return text;

        } catch (APIException e) {
            throw e;
        } catch (Exception e) {
            log.error("Lỗi khi gọi Gemini Vision API: {}", e.getMessage(), e);
            throw new APIException("Không thể phân tích ảnh: " + e.getMessage());
        }
    }

    /**
     * Phân tích ảnh với retry thông minh:
     * - Nếu bị 429, đọc retryDelay từ response và chờ đúng số giây đó
     * - Thử lại 1 lần sau khi chờ
     * - Nếu vẫn thất bại, ném exception (caller sẽ fallback metadata-only)
     */
    private String analyzeImageWithRetry(byte[] imageBytes, String mimeType) throws Exception {
        int maxRetries = 2;
        for (int attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                return analyzeImage(imageBytes, mimeType);
            } catch (APIException e) {
                String msg = e.getMessage() != null ? e.getMessage() : "";

                // Kiểm tra có phải lỗi 429 không
                if (msg.contains("429") || msg.contains("quota") || msg.contains("RESOURCE_EXHAUSTED")) {
                    if (attempt < maxRetries) {
                        // Đọc retry delay từ message (ví dụ: "Please retry in 23.985559991s")
                        long waitMs = parseRetryDelay(msg);
                        log.warn("    Vision API 429, chờ {}ms rồi thử lại (lần {}/{})...",
                                waitMs, attempt, maxRetries);
                        Thread.sleep(waitMs);
                        continue;
                    }
                }
                throw e; // Lỗi khác hoặc hết retry
            }
        }
        throw new APIException("Vision API thất bại sau " + maxRetries + " lần thử");
    }

    /**
     * Parse retry delay từ message Gemini 429.
     * Ví dụ: "Please retry in 23.985559991s." → 24000ms
     * Mặc định 30000ms nếu không parse được.
     */
    private long parseRetryDelay(String message) {
        try {
            // Tìm pattern "retry in Xs" hoặc "retry in X.Xs"
            java.util.regex.Matcher matcher = java.util.regex.Pattern
                    .compile("retry in ([0-9]+(?:\\.[0-9]+)?)s")
                    .matcher(message.toLowerCase());
            if (matcher.find()) {
                double seconds = Double.parseDouble(matcher.group(1));
                return (long) (seconds * 1000) + 2000; // Thêm 2s buffer
            }
        } catch (Exception ignored) {}
        return 35000; // Mặc định 35s nếu không parse được
    }

    // ==================== INDEX SẢN PHẨM ====================

    private String buildVisionPrompt() {
        return """
                Bạn là chuyên gia nhận dạng sản phẩm mỹ phẩm. Hãy phân tích hình ảnh và mô tả CHI TIẾT sản phẩm mỹ phẩm trong ảnh.
                
                BỎ QUA hoàn toàn: background, khung trang trí, chữ quảng cáo, voucher, banner marketing.
                CHỈ TẬP TRUNG vào sản phẩm mỹ phẩm chính trong ảnh.
                
                Mô tả bao gồm:
                - Loại sản phẩm (son môi, kem dưỡng, serum, sữa rửa mặt, phấn, mascara, ...)
                - Hình dạng bao bì (tuýp, chai, lọ, hộp, thỏi, ...)
                - Màu sắc bao bì (vỏ đen, trắng, vàng, trong suốt, ...)
                - Tên thương hiệu (nếu nhìn thấy trên bao bì)
                - Tên sản phẩm (nếu nhìn thấy trên bao bì)
                - Dung tích/kích thước (nếu nhìn thấy)
                - Đặc điểm nhận dạng khác (nắp pump, nắp xoay, ống nhỏ giọt, ...)
                
                Nếu ảnh KHÔNG chứa sản phẩm mỹ phẩm, hãy nói rõ: "Ảnh này không chứa sản phẩm mỹ phẩm."
                
                Trả lời bằng tiếng Việt, ngắn gọn, đi thẳng vào mô tả sản phẩm.
                """;
    }


    @Override
    @Async
    @Transactional
    public void indexProduct(Long productId) {
        try {
            Product product = productRepository.findById(productId).orElse(null);
            if (product == null || product.getDeletedAt() != null) {
                log.warn("Product {} không tồn tại hoặc đã xóa, bỏ qua index", productId);
                return;
            }

            log.info("Indexing embedding cho product #{}: {}", productId, product.getName());

            // 1. Kiểm tra xem đã có visionDescription chưa (tránh gọi lại Vision không cần thiết)
            String visionDescription = "";
            ProductEmbedding existing = embeddingRepository.findByProductProductId(productId).orElse(null);
            if (existing != null && existing.getVisionDescription() != null && !existing.getVisionDescription().isBlank()) {
                visionDescription = existing.getVisionDescription();
                log.info("  Dùng vision description có sẵn (bỏ qua Vision API)");
            } else {
                // 2. Lấy ảnh chính và phân tích bằng Gemini Vision
                com.luminous.api.model.ProductImage mainImage = product.getImages().stream()
                        .filter(img -> Boolean.TRUE.equals(img.getIsMain()))
                        .findFirst()
                        .orElse(product.getImages().isEmpty() ? null : product.getImages().get(0));

                if (mainImage != null && mainImage.getImageUrl() != null) {
                    try {
                        byte[] imageBytes = restTemplate.getForObject(mainImage.getImageUrl(), byte[].class);
                        if (imageBytes != null && imageBytes.length > 0) {
                            visionDescription = analyzeImageWithRetry(imageBytes, "image/jpeg");
                        }
                    } catch (Exception e) {
                        log.warn("  Không thể phân tích ảnh (fallback metadata-only): {}", e.getMessage());
                    }
                }
            }

            // 3. Build combined text = Vision description + metadata
            String combinedText = buildProductText(product, visionDescription);

            // 4. Generate embedding
            double[] vector = embeddingService.embed(combinedText);
            if (vector.length == 0) {
                log.warn("Embedding rỗng cho product #{}", productId);
                return;
            }

            // 5. Lưu vào DB
            ProductEmbedding embedding = (existing != null) ? existing : new ProductEmbedding();
            embedding.setProduct(product);
            embedding.setEmbeddingText(combinedText);
            embedding.setEmbeddingVector(objectMapper.writeValueAsString(vector));
            embedding.setVisionDescription(visionDescription);
            embeddingRepository.save(embedding);

            log.info("Indexed product #{}: {} | vision={} | dim={}",
                    productId, product.getName(),
                    visionDescription.isBlank() ? "metadata-only" : "vision+metadata",
                    vector.length);

        } catch (Exception e) {
            log.error("Lỗi khi index product #{}: {}", productId, e.getMessage(), e);
        }
    }

    @Override
    // Không dùng @Transactional ở đây — mỗi sản phẩm tự commit ngay sau khi save
    public void indexAllProducts() {
        log.info("=== BẮt ĐẦU INDEX TẤT CẢ SẢN PHẨM (Vision + Metadata) ===");

        List<Product> products = productRepository.findAll().stream()
                .filter(p -> p.getDeletedAt() == null
                        && p.getStatus() != ProductStatus.INACTIVE
                        && p.getStatus() != ProductStatus.DRAFT)
                .collect(Collectors.toList());

        log.info("Tìm thấy {} sản phẩm cần index", products.size());

        int success = 0;
        int failed = 0;
        int visionSuccess = 0;
        int visionSkipped = 0;
        int fullySkipped = 0; // Đã có đủ cả vision + vector, bỏ qua hoàn toàn

        for (int i = 0; i < products.size(); i++) {
            Product product = products.get(i);
            try {
                // 1. Kiểm tra đã index đầy đủ chưa
                ProductEmbedding existing = embeddingRepository
                        .findByProductProductId(product.getProductId()).orElse(null);

                boolean hasVector = existing != null
                        && existing.getEmbeddingVector() != null
                        && !existing.getEmbeddingVector().isBlank();
                boolean hasVision = existing != null
                        && existing.getVisionDescription() != null
                        && !existing.getVisionDescription().isBlank();

                // Đã có đủ vision + vector → bỏ qua hoàn toàn
                if (hasVector && hasVision) {
                    fullySkipped++;
                    log.debug("  SKIP [{}/{}]: {} (đã có vision+vector)", i + 1, products.size(), product.getName());
                    continue;
                }

                log.info("  Indexing [{}/{}]: {} (ID={}) | hasVector={}, hasVision={}",
                        i + 1, products.size(), product.getName(), product.getProductId(),
                        hasVector, hasVision);

                // 2. Lấy vision description
                String visionDescription = "";
                if (hasVision) {
                    // Đã có vision nhưng thiếu vector → dùng lại vision, chỉ re-embed
                    visionDescription = existing.getVisionDescription();
                    visionSkipped++;
                } else {
                    // Chưa có vision → gọi Vision API
                    com.luminous.api.model.ProductImage mainImage = product.getImages().stream()
                            .filter(img -> Boolean.TRUE.equals(img.getIsMain()))
                            .findFirst()
                            .orElse(product.getImages().isEmpty() ? null : product.getImages().get(0));

                    if (mainImage != null && mainImage.getImageUrl() != null) {
                        try {
                            byte[] imageBytes = restTemplate.getForObject(mainImage.getImageUrl(), byte[].class);
                            if (imageBytes != null && imageBytes.length > 0) {
                                visionDescription = analyzeImageWithRetry(imageBytes, "image/jpeg");
                                visionSuccess++;
                                log.info("    Vision OK: {} ký tự", visionDescription.length());
                            }
                        } catch (Exception e) {
                            log.warn("    Vision thất bại, fallback metadata-only: {}", e.getMessage());
                        }
                    }
                }

                // 3. Build text = Vision description + metadata
                String combinedText = buildProductText(product, visionDescription);

                // 4. Generate embedding
                double[] vector = embeddingService.embed(combinedText);
                if (vector.length == 0) {
                    log.warn("    Embedding rỗng, bỏ qua");
                    failed++;
                    continue;
                }

                // 5. Lưu vào DB
                ProductEmbedding embedding = (existing != null) ? existing : new ProductEmbedding();
                embedding.setProduct(product);
                embedding.setEmbeddingText(combinedText);
                embedding.setEmbeddingVector(objectMapper.writeValueAsString(vector));
                embedding.setVisionDescription(visionDescription);
                embeddingRepository.save(embedding);

                success++;
                log.info("    ✓ OK | mode={}",
                        visionDescription.isBlank() ? "metadata-only" : "vision+metadata");

                // Delay nhỏ giữa các lần gọi
                Thread.sleep(300);

            } catch (Exception e) {
                log.error("    ✗ Failed: {}", e.getMessage());
                failed++;
            }
        }

        log.info("=== INDEX HOÀN TẤT: {}/{} xử lý | Vision mới: {} | Vision reuse: {} | Bỏ qua (đủ rồi): {} | Thất bại: {} ===",
                success, products.size(), visionSuccess, visionSkipped, fullySkipped, failed);

    }

    // ==================== TÌM KIẾM BẰNG ẢNH ====================

    @Override
    public ImageSearchResponse searchByImage(MultipartFile image, int topK) {
        if (image.isEmpty()) {
            throw new APIException("Vui lòng chọn một ảnh để tìm kiếm!");
        }

        try {
            // 1. Phân tích ảnh upload bằng Gemini Vision
            byte[] imageBytes = image.getBytes();
            String mimeType = image.getContentType() != null ? image.getContentType() : "image/jpeg";
            String aiDescription = analyzeImage(imageBytes, mimeType);

            // Kiểm tra nếu ảnh không phải mỹ phẩm
            if (aiDescription.toLowerCase().contains("không chứa sản phẩm mỹ phẩm")
                    || aiDescription.toLowerCase().contains("không phải sản phẩm")) {
                ImageSearchResponse response = new ImageSearchResponse();
                response.setAiDescription(aiDescription);
                response.setTotalResults(0);
                response.setResults(new ArrayList<>());
                return response;
            }

            // 2. Generate embedding cho mô tả ảnh
            double[] queryVector = embeddingService.embed(aiDescription);
            if (queryVector.length == 0) {
                throw new APIException("Không thể tạo embedding cho ảnh!");
            }

            // 3. Load tất cả product embeddings
            List<ProductEmbedding> allEmbeddings = embeddingRepository.findByEmbeddingVectorIsNotNull();
            if (allEmbeddings.isEmpty()) {
                throw new APIException("Chưa có sản phẩm nào được index! Vui lòng chạy index trước.");
            }

            // 4. Tính cosine similarity cho từng sản phẩm
            List<Map.Entry<Long, Double>> similarities = new ArrayList<>();

            for (ProductEmbedding pe : allEmbeddings) {
                try {
                    double[] productVector = objectMapper.readValue(pe.getEmbeddingVector(), double[].class);
                    double similarity = embeddingService.cosineSimilarity(queryVector, productVector);
                    similarities.add(Map.entry(pe.getProduct().getProductId(), similarity));
                } catch (Exception e) {
                    log.warn("Lỗi parse vector cho product #{}: {}", pe.getProduct().getProductId(), e.getMessage());
                }
            }

            // 5. Sort theo similarity giảm dần, lấy top K
            similarities.sort((a, b) -> Double.compare(b.getValue(), a.getValue()));
            List<Map.Entry<Long, Double>> topResults = similarities.stream()
                    .limit(topK)
                    .collect(Collectors.toList());

            // 6. Build response
            List<ImageSearchResponse.ImageSearchItem> items = new ArrayList<>();
            for (Map.Entry<Long, Double> entry : topResults) {
                try {
                    Product product = productRepository.findById(entry.getKey()).orElse(null);
                    if (product == null || product.getDeletedAt() != null) continue;

                    ImageSearchResponse.ImageSearchItem item = new ImageSearchResponse.ImageSearchItem();
                    item.setProduct(mapToDTO(product));
                    item.setSimilarityScore(Math.round(entry.getValue() * 1000.0) / 1000.0);
                    items.add(item);
                } catch (Exception e) {
                    log.warn("Không thể load product #{}: {}", entry.getKey(), e.getMessage());
                }
            }

            ImageSearchResponse response = new ImageSearchResponse();
            response.setAiDescription(aiDescription);
            response.setTotalResults(items.size());
            response.setResults(items);

            log.info("Image search hoàn tất: {} kết quả, top similarity={}", items.size(),
                    items.isEmpty() ? "N/A" : items.get(0).getSimilarityScore());

            return response;

        } catch (APIException e) {
            throw e;
        } catch (IOException e) {
            throw new APIException("Không thể đọc file ảnh: " + e.getMessage());
        }
    }

    // ==================== HELPER ====================

    /**
     * Map Product entity → ProductDTO (simple mapping, tránh circular dependency với ProductService)
     */
    private ProductDTO mapToDTO(Product product) {
        ProductDTO dto = new ProductDTO();
        dto.setProductId(product.getProductId());
        dto.setName(product.getName());
        dto.setSlug(product.getSlug());
        dto.setDescription(product.getDescription());
        dto.setShortDescription(product.getShortDescription() != null
                ? product.getShortDescription() : product.getDescription());
        dto.setPrice(product.getPrice());
        dto.setSalePrice(product.getSalePrice());
        dto.setStatus(product.getStatus() != null ? product.getStatus().name() : null);
        dto.setCreatedAt(product.getCreatedAt());
        dto.setUpdatedAt(product.getUpdatedAt());

        if (product.getBrand() != null) {
            dto.setBrandId(product.getBrand().getBrandId());
            dto.setBrandName(product.getBrand().getName());
        }
        if (product.getCategory() != null) {
            dto.setCategoryId(product.getCategory().getCategoryId());
            dto.setCategoryName(product.getCategory().getName());
        }
        if (product.getImages() != null) {
            dto.setImages(product.getImages().stream().map(img -> {
                ProductImageDTO imgDTO = new ProductImageDTO();
                imgDTO.setImageId(img.getImageId());
                imgDTO.setImageUrl(img.getImageUrl());
                imgDTO.setIsMain(img.getIsMain());
                return imgDTO;
            }).collect(java.util.stream.Collectors.toList()));
        }
        return dto;
    }

    private String buildProductText(Product product, String visionDescription) {
        StringBuilder sb = new StringBuilder();

        // Thông tin metadata sản phẩm
        sb.append("Tên sản phẩm: ").append(product.getName()).append("\n");

        if (product.getBrand() != null) {
            sb.append("Thương hiệu: ").append(product.getBrand().getName()).append("\n");
        }
        if (product.getCategory() != null) {
            sb.append("Danh mục: ").append(product.getCategory().getName()).append("\n");
        }
        if (product.getShortDescription() != null && !product.getShortDescription().isBlank()) {
            sb.append("Mô tả ngắn: ").append(product.getShortDescription()).append("\n");
        }
        if (product.getDescription() != null && !product.getDescription().isBlank()) {
            sb.append("Mô tả: ").append(product.getDescription()).append("\n");
        }

        // Mô tả ảnh từ AI Vision
        if (visionDescription != null && !visionDescription.isBlank()) {
            sb.append("\nMô tả hình ảnh sản phẩm: ").append(visionDescription).append("\n");
        }

        return sb.toString();
    }

    // ==================== TÌM KIẾМ SEMANTIC (TEXT) ====================

    @Override
    public SemanticSearchResponse searchByText(String query, int topK) {
        if (query == null || query.trim().isBlank()) {
            throw new APIException("Vui lòng nhập từ khóa tìm kiếm!");
        }

        String trimmedQuery = query.trim();
        log.info("Semantic search: query='{}', topK={}", trimmedQuery, topK);

        // 1. Embed query text
        double[] queryVector = embeddingService.embed(trimmedQuery);
        if (queryVector.length == 0) {
            throw new APIException("Không thể tạo embedding cho từ khóa tìm kiếm!");
        }

        // 2. Load tất cả product embeddings
        List<ProductEmbedding> allEmbeddings = embeddingRepository.findByEmbeddingVectorIsNotNull();
        if (allEmbeddings.isEmpty()) {
            SemanticSearchResponse response = new SemanticSearchResponse();
            response.setQuery(trimmedQuery);
            response.setTotalResults(0);
            response.setResults(new ArrayList<>());
            return response;
        }

        // 3. Tính cosine similarity cho từng sản phẩm
        List<Map.Entry<Long, Double>> similarities = new ArrayList<>();
        for (ProductEmbedding pe : allEmbeddings) {
            try {
                double[] productVector = objectMapper.readValue(pe.getEmbeddingVector(), double[].class);
                double similarity = embeddingService.cosineSimilarity(queryVector, productVector);
                similarities.add(Map.entry(pe.getProduct().getProductId(), similarity));
            } catch (Exception e) {
                log.warn("Lỗi parse vector product #{}: {}", pe.getProduct().getProductId(), e.getMessage());
            }
        }

        // 4. Sort giảm dần, lấy top K
        similarities.sort((a, b) -> Double.compare(b.getValue(), a.getValue()));
        List<Map.Entry<Long, Double>> topResults = similarities.stream()
                .limit(topK)
                .collect(Collectors.toList());

        // 5. Build response
        List<SemanticSearchResponse.SemanticSearchItem> items = new ArrayList<>();
        for (Map.Entry<Long, Double> entry : topResults) {
            try {
                Product product = productRepository.findById(entry.getKey()).orElse(null);
                if (product == null || product.getDeletedAt() != null) continue;

                SemanticSearchResponse.SemanticSearchItem item = new SemanticSearchResponse.SemanticSearchItem();
                item.setProduct(mapToDTO(product));
                item.setSimilarityScore(Math.round(entry.getValue() * 1000.0) / 1000.0);
                items.add(item);
            } catch (Exception e) {
                log.warn("Không thể load product #{}: {}", entry.getKey(), e.getMessage());
            }
        }

        SemanticSearchResponse response = new SemanticSearchResponse();
        response.setQuery(trimmedQuery);
        response.setTotalResults(items.size());
        response.setResults(items);

        log.info("Semantic search hoàn tất: query='{}', {} kết quả, top score={}",
                trimmedQuery, items.size(),
                items.isEmpty() ? "N/A" : items.get(0).getSimilarityScore());

        return response;
    }

    // ==================== CLEAR EMBEDDINGS ====================

    @Override
    @Transactional
    public void clearAllEmbeddings() {
        long count = embeddingRepository.count();
        embeddingRepository.deleteAll();
        log.info("Đã xóa {} embeddings khỏi DB. Gọi index-embeddings để index lại.", count);
    }

    // ==================== PRODUCT RECOMMENDATION ====================

    @Override
    public List<ProductDTO> getRelatedProducts(Long productId, int topK) {
        log.info("Tìm sản phẩm tương tự cho product #{}, topK={}", productId, topK);

        // 1. Lấy embedding của sản phẩm hiện tại
        Optional<ProductEmbedding> targetEmbeddingOpt = embeddingRepository.findByProductProductId(productId);

        if (targetEmbeddingOpt.isPresent() && targetEmbeddingOpt.get().getEmbeddingVector() != null) {
            // ── Có embedding: dùng cosine similarity ──
            try {
                double[] targetVector = objectMapper.readValue(
                        targetEmbeddingOpt.get().getEmbeddingVector(), double[].class);

                List<ProductEmbedding> allEmbeddings = embeddingRepository.findByEmbeddingVectorIsNotNull();

                List<Map.Entry<Long, Double>> similarities = new ArrayList<>();
                for (ProductEmbedding pe : allEmbeddings) {
                    // Bỏ qua chính nó
                    if (pe.getProduct().getProductId().equals(productId)) continue;
                    try {
                        double[] vec = objectMapper.readValue(pe.getEmbeddingVector(), double[].class);
                        double score = embeddingService.cosineSimilarity(targetVector, vec);
                        similarities.add(Map.entry(pe.getProduct().getProductId(), score));
                    } catch (Exception ex) {
                        log.warn("Lỗi parse vector product #{}: {}", pe.getProduct().getProductId(), ex.getMessage());
                    }
                }

                // Sort giảm dần → lấy top K
                similarities.sort((a, b) -> Double.compare(b.getValue(), a.getValue()));

                List<ProductDTO> result = new ArrayList<>();
                for (Map.Entry<Long, Double> entry : similarities.stream().limit(topK).toList()) {
                    productRepository.findById(entry.getKey()).ifPresent(p -> {
                        if (p.getDeletedAt() == null) result.add(mapToDTO(p));
                    });
                }

                log.info("Recommendation cho #{}: {} sản phẩm (cosine similarity)", productId, result.size());
                return result;

            } catch (Exception e) {
                log.warn("Lỗi khi tính cosine similarity cho #{}: {} → fallback category", productId, e.getMessage());
            }
        }

        // ── Fallback: cùng category, sort bán chạy nhất ──
        return fallbackBySameCategory(productId, topK);
    }

    private List<ProductDTO> fallbackBySameCategory(Long productId, int topK) {
        log.info("Fallback: lấy sản phẩm cùng category cho product #{}", productId);
        return productRepository.findById(productId).map(product -> {
            if (product.getCategory() == null) return List.<ProductDTO>of();
            Long categoryId = product.getCategory().getCategoryId();
            return productRepository
                    .findByCategoryCategoryIdAndDeletedAtIsNull(categoryId,
                            org.springframework.data.domain.PageRequest.of(0, topK + 1,
                                    org.springframework.data.domain.Sort.by("createdAt").descending()))
                    .getContent().stream()
                    .filter(p -> !p.getProductId().equals(productId))
                    .limit(topK)
                    .map(this::mapToDTO)
                    .collect(Collectors.toList());
        }).orElse(List.of());
    }
}
