package com.luminous.api.payload.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class BannerRequest {
    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Image URL is required")
    private String imageUrl;

    private String linkUrl;
    private int displayOrder;
    private boolean isActive = true;
}
