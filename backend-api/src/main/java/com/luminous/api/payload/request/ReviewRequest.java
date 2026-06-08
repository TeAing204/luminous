package com.luminous.api.payload.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReviewRequest {
    @NotNull(message = "San pham khong duoc de trong")
    private Long productId;

    @NotNull(message = "So sao khong duoc de trong")
    @Min(value = 1, message = "So sao toi thieu la 1")
    @Max(value = 5, message = "So sao toi da la 5")
    private Integer rating;

    private String comment;
}
