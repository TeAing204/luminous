package com.luminous.api.controller;

import com.luminous.api.enums.ReviewStatus;
import com.luminous.api.payload.response.AdminReviewDTO;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.service.interfaces.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/reviews")
@RequiredArgsConstructor
public class AdminReviewController {

    private final ReviewService reviewService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('REVIEWS_VIEW')")
    public ResponseEntity<PagedResponse<AdminReviewDTO>> getAllReviews(
            @RequestParam(required = false) ReviewStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        
        Page<AdminReviewDTO> reviewPage = reviewService.getAllReviewsAdmin(status, page, size);
        return ResponseEntity.ok(new PagedResponse<>(
                reviewPage.getContent(),
                reviewPage.getNumber(),
                reviewPage.getSize(),
                reviewPage.getTotalElements(),
                reviewPage.getTotalPages(),
                reviewPage.isLast()
        ));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('REVIEWS_VIEW')")
    public ResponseEntity<AdminReviewDTO> updateStatus(
            @PathVariable Long id,
            @RequestParam ReviewStatus status) {
        return ResponseEntity.ok(reviewService.updateReviewStatus(id, status));
    }
    
    @PutMapping("/{id}/reply")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('REVIEWS_VIEW')")
    public ResponseEntity<AdminReviewDTO> replyToReview(
            @PathVariable Long id,
            @RequestBody String reply) {
        return ResponseEntity.ok(reviewService.replyToReview(id, reply));
    }
}
