package com.luminous.api.service.interfaces;

import com.luminous.api.payload.ProductDTO;
import com.luminous.api.payload.response.ImageSearchResponse;
import com.luminous.api.payload.response.SemanticSearchResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface ImageSearchService {

    /**
     * Phân tích ảnh bằng Gemini Vision → trả về mô tả text chi tiết
     */
    String analyzeImage(byte[] imageBytes, String mimeType);

    /**
     * Index embedding cho 1 sản phẩm (gọi khi tạo/sửa product)
     */
    void indexProduct(Long productId);

    /**
     * Index tất cả sản phẩm ACTIVE (gọi 1 lần qua admin endpoint)
     */
    void indexAllProducts();

    /**
     * Tìm kiếm sản phẩm bằng ảnh upload
     */
    ImageSearchResponse searchByImage(MultipartFile image, int topK);

    /**
     * Tìm kiếm sản phẩm bằng text tự nhiên qua AI embedding (semantic search)
     */
    SemanticSearchResponse searchByText(String query, int topK);

    /**
     * Gợi ý sản phẩm tương tự dựa trên AI embedding (cosine similarity)
     * Fallback: nếu chưa có embedding → trả về sản phẩm cùng category, sort bán chạy
     */
    List<ProductDTO> getRelatedProducts(Long productId, int topK);

    /**
     * Xóa toàn bộ embeddings — dùng khi muốn chạy lại index từ đầu
     */
    void clearAllEmbeddings();
}
