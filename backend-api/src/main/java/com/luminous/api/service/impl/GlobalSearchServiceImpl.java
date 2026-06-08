package com.luminous.api.service.impl;

import com.luminous.api.model.Order;
import com.luminous.api.model.Product;
import com.luminous.api.model.User;
import com.luminous.api.payload.response.GlobalSearchResponse;
import com.luminous.api.repository.OrderRepository;
import com.luminous.api.repository.ProductRepository;
import com.luminous.api.repository.UserRepository;
import com.luminous.api.service.interfaces.GlobalSearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GlobalSearchServiceImpl implements GlobalSearchService {

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    @Override
    public GlobalSearchResponse searchAdmin(String query, int limitPerCategory) {
        Pageable pageable = PageRequest.of(0, limitPerCategory);
        
        // Prepare normalized keyword for products
        String normalizedKeyword = query.toLowerCase().replaceAll("[^a-z0-9]", "");

        // 1. Search Products
        List<Product> products = productRepository.searchProducts(query, normalizedKeyword, pageable).getContent();
        List<GlobalSearchResponse.SearchResultItem> productItems = products.stream().map(p -> 
            GlobalSearchResponse.SearchResultItem.builder()
                .id(p.getProductId().toString())
                .title(p.getName())
                .subtitle(p.getCategory() != null ? p.getCategory().getName() : "")
                .image(p.getImages() != null && !p.getImages().isEmpty() ? p.getImages().get(0).getImageUrl() : null)
                .type("PRODUCT")
                .link("/products/" + p.getProductId())
                .build()
        ).collect(Collectors.toList());

        // 2. Search Orders
        List<Order> orders = orderRepository.searchOrders(query, pageable).getContent();
        List<GlobalSearchResponse.SearchResultItem> orderItems = orders.stream().map(o -> 
            GlobalSearchResponse.SearchResultItem.builder()
                .id(o.getOrderId().toString())
                .title("Đơn hàng #" + o.getOrderId())
                .subtitle(o.getUser() != null ? o.getUser().getName() : "Khách ẩn danh")
                .image(null)
                .type("ORDER")
                .link("/orders/" + o.getOrderId())
                .build()
        ).collect(Collectors.toList());

        // 3. Search Users
        List<User> users = userRepository.searchAllUsers(query, pageable).getContent();
        List<GlobalSearchResponse.SearchResultItem> userItems = users.stream().map(u -> 
            GlobalSearchResponse.SearchResultItem.builder()
                .id(u.getUserId().toString())
                .title(u.getName())
                .subtitle(u.getEmail())
                .image(u.getAvatarUrl())
                .type("USER")
                .link("/customers/" + u.getUserId())
                .build()
        ).collect(Collectors.toList());

        return GlobalSearchResponse.builder()
                .products(productItems)
                .orders(orderItems)
                .users(userItems)
                .build();
    }
}
