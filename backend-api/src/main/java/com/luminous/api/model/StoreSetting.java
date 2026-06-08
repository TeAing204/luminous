package com.luminous.api.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "store_settings")
public class StoreSetting {

    @Id
    private Long id;

    private String storeName;
    private String primaryColor;
    private String secondaryColor;
    private String accentColor;
    private String storeLogoUrl;
    private String faviconUrl;
    private String headlineFont;
    private String bodyFont;

    // Homepage configuration
    private String featuredProductIds; // comma-separated: "5,12,3,8"
    private String featuredCategoryIds; // comma-separated: "1,3,5"

}
