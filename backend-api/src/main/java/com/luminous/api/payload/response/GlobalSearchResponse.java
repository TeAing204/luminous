package com.luminous.api.payload.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class GlobalSearchResponse {
    private List<SearchResultItem> products;
    private List<SearchResultItem> orders;
    private List<SearchResultItem> users;
    
    @Data
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class SearchResultItem {
        private String id;
        private String title;
        private String subtitle;
        private String image;
        private String type; // PRODUCT, ORDER, USER
        private String link; // Optional direct link for frontend
    }
}
