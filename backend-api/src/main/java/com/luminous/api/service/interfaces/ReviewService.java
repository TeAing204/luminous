package com.luminous.api.service.interfaces;

import com.luminous.api.model.Review;
import com.luminous.api.payload.response.MyReviewDTO;
import com.luminous.api.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import org.springframework.data.domain.Page;
import com.luminous.api.enums.ReviewStatus;
import com.luminous.api.payload.request.ReviewRequest;
import com.luminous.api.payload.response.AdminReviewDTO;
import com.luminous.api.payload.response.PublicReviewDTO;
import com.luminous.api.payload.response.ReviewStatsDTO;

public interface ReviewService {
    public List<MyReviewDTO> getMyReviews(Long userId);
    
    public MyReviewDTO createReview(Long userId, ReviewRequest request);
    
    public Page<AdminReviewDTO> getAllReviewsAdmin(ReviewStatus status, int page, int size);
    
    public AdminReviewDTO updateReviewStatus(Long reviewId, ReviewStatus status);
    
    public AdminReviewDTO replyToReview(Long reviewId, String reply);
    
    public Page<PublicReviewDTO> getPublicReviews(Long productId, Integer rating, int page, int size);

    public ReviewStatsDTO getReviewStats(Long productId);
}
