package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;
import com.luminous.api.model.*;
import com.luminous.api.enums.*;
import com.luminous.api.exception.*;
import com.luminous.api.payload.request.ReviewRequest;
import com.luminous.api.payload.response.AdminReviewDTO;
import com.luminous.api.payload.response.MyReviewDTO;
import com.luminous.api.payload.response.PublicReviewDTO;
import com.luminous.api.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import com.luminous.api.payload.response.ReviewStatsDTO;
import java.util.HashMap;
import java.util.Map;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReviewServiceImpl implements ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;
    @Autowired
    private ProductRepository productRepository;
    @Autowired
    private UserRepository userRepository;
    // orderRepository đã được thay bằng query trực tiếp trong ReviewRepository
    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    public List<MyReviewDTO> getMyReviews(Long userId) {
        List<Review> reviews = reviewRepository.findByUserUserId(userId);
        return reviews.stream().map(this::mapToMyReviewDTO).collect(Collectors.toList());
    }

    @Override
    public MyReviewDTO createReview(Long userId, ReviewRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", request.getProductId()));

        // Dùng 1 query JPQL thay vì load toàn bộ orders (tránh N+1 problem)
        boolean hasBought = reviewRepository.hasUserPurchasedProduct(userId, product.getProductId());

        if (!hasBought) {
            throw new APIException("Không thể đánh giá! Bạn chưa mua và nhận hàng thành công sản phẩm này.");
        }

        Review review = new Review();
        review.setUser(user);
        review.setProduct(product);
        review.setRating(request.getRating());
        review.setComment(request.getComment());
        review.setStatus(ReviewStatus.PENDING);

        Review saved = reviewRepository.save(review);

        AdminReviewDTO adminDto = mapToAdminDTO(saved);
        // Real-time broadcast to admin
        messagingTemplate.convertAndSend("/topic/admin/reviews", adminDto);

        return mapToMyReviewDTO(saved);
    }

    public Page<AdminReviewDTO> getAllReviewsAdmin(ReviewStatus status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Review> reviews;
        if (status != null) {
            reviews = reviewRepository.findByStatus(status, pageable);
        } else {
            reviews = reviewRepository.findAll(pageable);
        }
        return reviews.map(this::mapToAdminDTO);
    }

    public AdminReviewDTO updateReviewStatus(Long reviewId, ReviewStatus status) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review", "id", reviewId));
        review.setStatus(status);
        Review saved = reviewRepository.save(review);
        return mapToAdminDTO(saved);
    }

    public AdminReviewDTO replyToReview(Long reviewId, String reply) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review", "id", reviewId));
        review.setAdminReply(reply);
        Review saved = reviewRepository.save(review);
        return mapToAdminDTO(saved);
    }

    public Page<PublicReviewDTO> getPublicReviews(Long productId, Integer rating, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Review> reviews = reviewRepository.findByProductIdAndStatusAndRating(productId, ReviewStatus.APPROVED, rating, pageable);
        return reviews.map(this::mapToPublicDTO);
    }

    @Override
    public ReviewStatsDTO getReviewStats(Long productId) {
        Double avgRating = reviewRepository.getAverageRating(productId);
        Long totalReviews = reviewRepository.getTotalReviews(productId);
        List<Object[]> distribution = reviewRepository.getRatingDistribution(productId);

        Map<Integer, Long> distMap = new HashMap<>();
        distMap.put(1, 0L);
        distMap.put(2, 0L);
        distMap.put(3, 0L);
        distMap.put(4, 0L);
        distMap.put(5, 0L);

        for (Object[] row : distribution) {
            Integer rating = (Integer) row[0];
            Long count = (Long) row[1];
            if (rating != null && distMap.containsKey(rating)) {
                distMap.put(rating, count);
            }
        }

        return new ReviewStatsDTO(avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : 0.0, totalReviews != null ? totalReviews : 0L, distMap);
    }

    private MyReviewDTO mapToMyReviewDTO(Review review) {
        MyReviewDTO dto = new MyReviewDTO();
        dto.setReviewId(review.getReviewId());
        dto.setRating(review.getRating());
        dto.setComment(review.getComment());
        dto.setCreatedAt(review.getCreatedAt());

        if (review.getProduct() != null) {
            dto.setProductId(review.getProduct().getProductId());
            dto.setProductName(review.getProduct().getName());
            dto.setProductSlug(review.getProduct().getSlug());

            String imageUrl = null;
            if (review.getProduct().getImages() != null && !review.getProduct().getImages().isEmpty()) {
                imageUrl = review.getProduct().getImages().stream()
                    .filter(img -> img.getIsMain() != null && img.getIsMain())
                    .findFirst()
                    .map(ProductImage::getImageUrl)
                    .orElse(review.getProduct().getImages().get(0).getImageUrl());
            }
            dto.setProductMainImage(imageUrl);
        }
        return dto;
    }

    private AdminReviewDTO mapToAdminDTO(Review review) {
        AdminReviewDTO dto = new AdminReviewDTO();
        dto.setReviewId(review.getReviewId());
        dto.setRating(review.getRating());
        dto.setComment(review.getComment());
        dto.setCreatedAt(review.getCreatedAt());
        dto.setStatus(review.getStatus());
        dto.setAdminReply(review.getAdminReply());

        if (review.getUser() != null) {
            dto.setUserId(review.getUser().getUserId());
            dto.setUserName(review.getUser().getName());
            dto.setUserEmail(review.getUser().getEmail());
            dto.setUserAvatar(review.getUser().getAvatarUrl());
        }

        if (review.getProduct() != null) {
            dto.setProductId(review.getProduct().getProductId());
            dto.setProductName(review.getProduct().getName());
            if (review.getProduct().getImages() != null && !review.getProduct().getImages().isEmpty()) {
                dto.setProductMainImage(review.getProduct().getImages().get(0).getImageUrl());
            }
        }
        return dto;
    }

    private PublicReviewDTO mapToPublicDTO(Review review) {
        PublicReviewDTO dto = new PublicReviewDTO();
        dto.setReviewId(review.getReviewId());
        dto.setRating(review.getRating());
        dto.setComment(review.getComment());
        dto.setCreatedAt(review.getCreatedAt());
        dto.setAdminReply(review.getAdminReply());

        if (review.getUser() != null) {
            dto.setUserName(review.getUser().getName());
            dto.setUserAvatar(review.getUser().getAvatarUrl());
        }
        return dto;
    }
}
