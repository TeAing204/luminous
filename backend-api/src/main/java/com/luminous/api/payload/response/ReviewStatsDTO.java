package com.luminous.api.payload.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReviewStatsDTO {
    private Double averageRating;
    private Long totalReviews;
    private Map<Integer, Long> ratingsDist;
}
