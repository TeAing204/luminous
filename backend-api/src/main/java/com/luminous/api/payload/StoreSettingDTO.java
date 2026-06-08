package com.luminous.api.payload;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StoreSettingDTO {
    private String storeName;
    private String primaryColor;
    private String secondaryColor;
    private String accentColor;
    private String storeLogoUrl;
    private String faviconUrl;
    private String headlineFont;
    private String bodyFont;
    private String featuredProductIds;
    private String featuredCategoryIds;
}
