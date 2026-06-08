package com.luminous.api.payload.response;

import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
public class MyReviewDTO {
    private Long reviewId;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;
    
    // Thông tin sản phẩm
    private Long productId;
    private String productName;
    private String productSlug;
    private String productMainImage;
}
