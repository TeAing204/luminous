package com.luminous.api.payload.response;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class PublicReviewDTO {
    private Long reviewId;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;
    private String adminReply;
    
    // User info (anonymized/public safe)
    private String userName;
    private String userAvatar;
}
