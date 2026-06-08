package com.luminous.api.payload.response;

import com.luminous.api.enums.ReviewStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AdminReviewDTO {
    private Long reviewId;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;
    private ReviewStatus status;
    private String adminReply;
    
    // User info
    private Long userId;
    private String userName;
    private String userEmail;
    private String userAvatar;

    // Product info
    private Long productId;
    private String productName;
    private String productMainImage;
}
