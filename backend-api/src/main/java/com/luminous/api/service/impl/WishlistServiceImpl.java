package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;

import com.luminous.api.exception.APIException;
import com.luminous.api.model.Product;
import com.luminous.api.model.ProductImage;
import com.luminous.api.model.User;
import com.luminous.api.model.Wishlist;
import com.luminous.api.model.WishlistItem;
import com.luminous.api.payload.response.UserInfoResponse;
import com.luminous.api.payload.response.WishlistResponse;
import com.luminous.api.repository.ProductRepository;
import com.luminous.api.repository.UserRepository;
import com.luminous.api.repository.WishlistItemRepository;
import com.luminous.api.repository.WishlistRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class WishlistServiceImpl implements WishlistService {

    @Autowired
    private WishlistRepository wishlistRepository;

    @Autowired
    private WishlistItemRepository wishlistItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AuthService authService;

    private User getCurrentUserEntity() {
        UserInfoResponse userInfo = authService.getCurrentUser();
        return userRepository.findById(userInfo.getId())
                .orElseThrow(() -> new APIException("Không tìm thấy người dùng"));
    }

    private Wishlist getOrCreateWishlist(User user) {
        return wishlistRepository.findByUserUserId(user.getUserId())
                .orElseGet(() -> {
                    Wishlist newWishlist = new Wishlist();
                    newWishlist.setUser(user);
                    return wishlistRepository.save(newWishlist);
                });
    }

    @Override
    public List<WishlistResponse> getUserWishlist() {
        User user = getCurrentUserEntity();
        Wishlist wishlist = getOrCreateWishlist(user);

        return wishlist.getWishlistItems().stream()
                .map(item -> {
                    Product product = item.getProduct();
                    String mainImage = product.getImages().stream()
                            .filter(img -> Boolean.TRUE.equals(img.getIsMain()))
                            .map(ProductImage::getImageUrl)
                            .findFirst()
                            .orElse(product.getImages().isEmpty() ? null : product.getImages().get(0).getImageUrl());
                    
                    BigDecimal price = product.getSalePrice() != null ? product.getSalePrice() : product.getPrice();

                    return new WishlistResponse(
                            item.getWishlistItemId(),
                            product.getProductId(),
                            product.getName(),
                            product.getSlug(),
                            price,
                            mainImage
                    );
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void addProductToWishlist(Long productId) {
        User user = getCurrentUserEntity();
        Wishlist wishlist = getOrCreateWishlist(user);

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new APIException("Sản phẩm không tồn tại"));

        // Kiểm tra xem đã có trong wishlist chưa
        boolean exists = wishlist.getWishlistItems().stream()
                .anyMatch(item -> item.getProduct().getProductId().equals(productId));

        if (!exists) {
            WishlistItem newItem = new WishlistItem();
            newItem.setWishlist(wishlist);
            newItem.setProduct(product);
            wishlistItemRepository.save(newItem);
        }
    }

    @Override
    @Transactional
    public void removeProductFromWishlist(Long productId) {
        User user = getCurrentUserEntity();
        Optional<Wishlist> optionalWishlist = wishlistRepository.findByUserUserId(user.getUserId());

        if (optionalWishlist.isPresent()) {
            Wishlist wishlist = optionalWishlist.get();
            WishlistItem itemToRemove = wishlist.getWishlistItems().stream()
                    .filter(item -> item.getProduct().getProductId().equals(productId))
                    .findFirst()
                    .orElse(null);

            if (itemToRemove != null) {
                wishlistItemRepository.delete(itemToRemove);
                wishlist.getWishlistItems().remove(itemToRemove);
            }
        }
    }

    @Override
    @Transactional
    public void clearWishlist() {
        User user = getCurrentUserEntity();
        Optional<Wishlist> optionalWishlist = wishlistRepository.findByUserUserId(user.getUserId());

        if (optionalWishlist.isPresent()) {
            Wishlist wishlist = optionalWishlist.get();
            wishlistItemRepository.deleteAll(wishlist.getWishlistItems());
            wishlist.getWishlistItems().clear();
        }
    }
}
