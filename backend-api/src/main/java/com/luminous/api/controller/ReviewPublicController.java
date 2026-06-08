package com.luminous.api.controller;

import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.payload.response.PublicReviewDTO;
import com.luminous.api.service.interfaces.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public/products/{productId}/reviews")
@RequiredArgsConstructor
public class ReviewPublicController {

    private final ReviewService reviewService;

    @GetMapping
    public ResponseEntity<PagedResponse<PublicReviewDTO>> getProductReviews(
            @PathVariable Long productId,
            @RequestParam(required = false) Integer rating,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Page<PublicReviewDTO> reviewPage = reviewService.getPublicReviews(productId, rating, page, size);
        return ResponseEntity.ok(new PagedResponse<>(
                reviewPage.getContent(),
                reviewPage.getNumber(),
                reviewPage.getSize(),
                reviewPage.getTotalElements(),
                reviewPage.getTotalPages(),
                reviewPage.isLast()
        ));
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getProductReviewStats(@PathVariable Long productId) {
        return ResponseEntity.ok(reviewService.getReviewStats(productId));
    }
}
