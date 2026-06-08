package com.luminous.api.service.interfaces;

import com.luminous.api.payload.request.CartRequest;
import com.luminous.api.payload.response.CartResponse;

public interface CartService {
    CartResponse getMyCart(Long userId);
    CartResponse addToCart(Long userId, CartRequest request);
    CartResponse removeFromCart(Long userId, Long cartItemId);
    CartResponse updateCartItem(Long userId, Long cartItemId, Integer quantity);
    void clearCart(Long userId);
}
