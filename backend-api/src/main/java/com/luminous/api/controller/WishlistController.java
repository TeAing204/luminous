package com.luminous.api.controller;

import com.luminous.api.payload.MessageResponse;
import com.luminous.api.payload.response.WishlistResponse;
import com.luminous.api.service.interfaces.WishlistService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    @Autowired
    private WishlistService wishlistService;

    @GetMapping
    public ResponseEntity<List<WishlistResponse>> getUserWishlist() {
        return ResponseEntity.ok(wishlistService.getUserWishlist());
    }

    @PostMapping("/{productId}")
    public ResponseEntity<?> addProductToWishlist(@PathVariable Long productId) {
        wishlistService.addProductToWishlist(productId);
        return ResponseEntity.ok(new MessageResponse("Sản phẩm đã được thêm vào danh sách yêu thích"));
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<?> removeProductFromWishlist(@PathVariable Long productId) {
        wishlistService.removeProductFromWishlist(productId);
        return ResponseEntity.ok(new MessageResponse("Đã xóa sản phẩm khỏi danh sách yêu thích"));
    }

    @DeleteMapping("/clear")
    public ResponseEntity<?> clearWishlist() {
        wishlistService.clearWishlist();
        return ResponseEntity.ok(new MessageResponse("Đã xóa toàn bộ danh sách yêu thích"));
    }
}
