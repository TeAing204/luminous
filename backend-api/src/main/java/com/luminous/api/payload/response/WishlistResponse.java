package com.luminous.api.payload.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class WishlistResponse {
    private Long wishlistItemId;
    private Long productId;
    private String name;
    private String slug;
    private BigDecimal price;
    private String mainImageUrl;
}
