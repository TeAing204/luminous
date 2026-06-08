package com.luminous.api.payload;

import com.luminous.api.model.Banner;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class BannerDTO {
    private Long id;
    private String title;
    private String imageUrl;
    private String linkUrl;
    private int displayOrder;
    private boolean isActive;
    private LocalDateTime createdAt;
    
    public static BannerDTO fromEntity(Banner banner) {
        return BannerDTO.builder()
                .id(banner.getId())
                .title(banner.getTitle())
                .imageUrl(banner.getImageUrl())
                .linkUrl(banner.getLinkUrl())
                .displayOrder(banner.getDisplayOrder())
                .isActive(banner.isActive())
                .createdAt(banner.getCreatedAt())
                .build();
    }
}
