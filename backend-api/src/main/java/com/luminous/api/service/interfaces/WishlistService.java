package com.luminous.api.service.interfaces;

import com.luminous.api.payload.response.WishlistResponse;
import java.util.List;

public interface WishlistService {
    List<WishlistResponse> getUserWishlist();
    void addProductToWishlist(Long productId);
    void removeProductFromWishlist(Long productId);
    void clearWishlist();
}
