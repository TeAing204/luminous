package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;

import com.luminous.api.exception.ResourceNotFoundException;
import com.luminous.api.model.*;
import com.luminous.api.payload.request.CartRequest;
import com.luminous.api.payload.response.CartItemResponse;
import com.luminous.api.payload.response.CartResponse;
import com.luminous.api.repository.CartItemRepository;
import com.luminous.api.repository.CartRepository;
import com.luminous.api.repository.ProductVariantRepository;
import com.luminous.api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CartServiceImpl implements CartService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductVariantRepository productVariantRepository;

    @Override
    @Transactional
    public CartResponse getMyCart(Long userId) {
        Cart cart = getOrCreateCart(userId);
        return mapToCartResponse(cart);
    }

    @Override
    @Transactional
    public CartResponse addToCart(Long userId, CartRequest request) {
        Cart cart = getOrCreateCart(userId);
        ProductVariant variant = productVariantRepository.findById(request.getVariantId())
                .orElseThrow(() -> new ResourceNotFoundException("Variant", "id", request.getVariantId()));

        Optional<CartItem> existingItemOptional = cartItemRepository.findByCartCartIdAndProductVariantVariantId(cart.getCartId(), variant.getVariantId());

        if (existingItemOptional.isPresent()) {
            CartItem existingItem = existingItemOptional.get();
            existingItem.setQuantity(existingItem.getQuantity() + request.getQuantity());
            cartItemRepository.save(existingItem);
        } else {
            CartItem newItem = new CartItem();
            newItem.setCart(cart);
            newItem.setProductVariant(variant);
            newItem.setQuantity(request.getQuantity());
            cart.getCartItems().add(newItem);
            cartItemRepository.save(newItem);
        }

        return mapToCartResponse(getOrCreateCart(userId));
    }

    @Override
    @Transactional
    public CartResponse updateCartItem(Long userId, Long cartItemId, Integer quantity) {
        Cart cart = getOrCreateCart(userId);
        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("CartItem", "id", cartItemId));

        if (!cartItem.getCart().getCartId().equals(cart.getCartId())) {
            throw new RuntimeException("Cart item does not belong to the current user");
        }

        if (quantity <= 0) {
            cartItemRepository.delete(cartItem);
            cart.getCartItems().remove(cartItem);
        } else {
            cartItem.setQuantity(quantity);
            cartItemRepository.save(cartItem);
        }
        
        return mapToCartResponse(cart);
    }

    @Override
    @Transactional
    public CartResponse removeFromCart(Long userId, Long cartItemId) {
        return updateCartItem(userId, cartItemId, 0);
    }

    private Cart getOrCreateCart(Long userId) {
        Optional<Cart> optionalCart = cartRepository.findByUserUserId(userId);
        if (optionalCart.isPresent()) {
            return optionalCart.get();
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        Cart cart = new Cart();
        cart.setUser(user);
        return cartRepository.save(cart);
    }

    @Override
    @Transactional
    public void clearCart(Long userId) {
        Optional<Cart> optionalCart = cartRepository.findByUserUserId(userId);
        if (optionalCart.isPresent()) {
            Cart cart = optionalCart.get();
            cart.getCartItems().clear();
            cartRepository.save(cart);
        }
    }

    private CartResponse mapToCartResponse(Cart cart) {
        List<CartItemResponse> items = cart.getCartItems().stream().map(item -> {
            ProductVariant variant = item.getProductVariant();
            Product product = variant.getProduct();
            
            String variantName = variant.getVariantValues().stream()
                    .map(VariantValue::getValue)
                    .collect(Collectors.joining(" - "));
                    
            String imageUrl = variant.getImageUrl() != null ? variant.getImageUrl() : 
                (product.getImages() != null && !product.getImages().isEmpty() ? product.getImages().get(0).getImageUrl() : null);

            BigDecimal price = variant.getSalePrice() != null ? variant.getSalePrice() :
                (variant.getPrice() != null ? variant.getPrice() : 
                (product.getSalePrice() != null ? product.getSalePrice() : product.getPrice()));

            return CartItemResponse.builder()
                    .cartItemId(item.getCartItemId())
                    .productId(product.getProductId())
                    .variantId(variant.getVariantId())
                    .sku(variant.getSku())
                    .productName(product.getName())
                    .variantName(variantName)
                    .price(price)
                    .imageUrl(imageUrl)
                    .quantity(item.getQuantity())
                    .build();
        }).collect(Collectors.toList());

        BigDecimal totalPrice = items.stream()
                .map(item -> item.getPrice().multiply(new BigDecimal(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Integer totalQuantity = items.stream()
                .mapToInt(CartItemResponse::getQuantity)
                .sum();

        return CartResponse.builder()
                .cartId(cart.getCartId())
                .items(items)
                .totalPrice(totalPrice)
                .totalQuantity(totalQuantity)
                .build();
    }
}
