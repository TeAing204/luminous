package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;
import com.luminous.api.util.OrderMapperUtil;
import com.luminous.api.enums.*;
import com.luminous.api.exception.APIException;
import com.luminous.api.exception.ResourceNotFoundException;
import com.luminous.api.model.*;
import com.luminous.api.payload.CustomerOrderDTO;
import com.luminous.api.payload.request.GuestPlaceOrderRequest;
import com.luminous.api.payload.request.PlaceOrderRequest;
import com.luminous.api.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CustomerOrderServiceImpl implements CustomerOrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductVariantRepository productVariantRepository;

    @Autowired
    private UserAddressRepository userAddressRepository;

    @Autowired
    private InventoryLogRepository inventoryLogRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private CouponService couponService;

    @Autowired
    private CouponUsageRepository couponUsageRepository;

    @Autowired
    private CouponRepository couponRepository;

    @Autowired
    private ProductService productService;

    // ==================== ĐẶT HÀNG ====================
    @Override
    @Transactional
    public CustomerOrderDTO placeOrder(Long userId, PlaceOrderRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        // 1. Lấy giỏ hàng
        Cart cart = cartRepository.findByUserUserId(userId)
                .orElseThrow(() -> new APIException("Giỏ hàng trống, không thể đặt hàng"));

        if (cart.getCartItems() == null || cart.getCartItems().isEmpty()) {
            throw new APIException("Giỏ hàng trống, không thể đặt hàng");
        }

        // 2. Tạo đơn hàng
        Order order = new Order();
        order.setUser(user);
        order.setStatus(OrderStatus.PENDING);
        order.setPaymentStatus(PaymentStatus.UNPAID);
        if (request.getNote() != null && !request.getNote().isBlank()) {
            order.setNote(request.getNote());
        }

        // 3. Chuyển cart items → order items + tính tổng
        BigDecimal totalAmount = BigDecimal.ZERO;

        for (CartItem cartItem : cart.getCartItems()) {
            // Dùng pessimistic lock để tránh race condition đồng thời
            ProductVariant variant = productVariantRepository.findByIdForUpdate(cartItem.getProductVariant().getVariantId())
                    .orElseThrow(() -> new APIException("Biến thể sản phẩm không tồn tại"));
            Product product = variant.getProduct();

            // Kiểm tra tồn kho
            if (variant.getStockQuantity() != null && variant.getStockQuantity() < cartItem.getQuantity()) {
                throw new APIException("Sản phẩm '" + product.getName() + "' không đủ số lượng trong kho");
            }

            BigDecimal price = variant.getSalePrice() != null ? variant.getSalePrice() :
                    (variant.getPrice() != null ? variant.getPrice() :
                    (product.getSalePrice() != null ? product.getSalePrice() : product.getPrice()));

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProductVariant(variant);
            orderItem.setProductName(product.getName());
            orderItem.setPrice(price);
            orderItem.setQuantity(cartItem.getQuantity());

            order.getOrderItems().add(orderItem);

            totalAmount = totalAmount.add(price.multiply(new BigDecimal(cartItem.getQuantity())));

            // Trừ tồn kho + ghi InventoryLog
            if (variant.getStockQuantity() != null) {
                variant.setStockQuantity(variant.getStockQuantity() - cartItem.getQuantity());
                productVariantRepository.save(variant);

                InventoryLog log = new InventoryLog();
                log.setProductVariant(variant);
                log.setChangeQuantity(-cartItem.getQuantity());
                log.setReason(InventoryReason.ORDER);
                inventoryLogRepository.save(log);

                // Cập nhật trạng thái sản phẩm nếu hết hàng
                productService.updateProductStatusBasedOnStock(product.getProductId());
            }
        }

        BigDecimal discountAmount = BigDecimal.ZERO;
        Coupon usedCoupon = null;

        if (request.getCouponCode() != null && !request.getCouponCode().isBlank()) {
            usedCoupon = couponService.validateCoupon(request.getCouponCode(), totalAmount);
            
            if (usedCoupon.getDiscountType() == DiscountType.PERCENT) {
                discountAmount = totalAmount.multiply(usedCoupon.getDiscountValue()).divide(new BigDecimal("100"));
                if (usedCoupon.getMaxDiscount() != null && discountAmount.compareTo(usedCoupon.getMaxDiscount()) > 0) {
                    discountAmount = usedCoupon.getMaxDiscount();
                }
            } else if (usedCoupon.getDiscountType() == DiscountType.FIXED) {
                discountAmount = usedCoupon.getDiscountValue();
            }

            if (discountAmount.compareTo(totalAmount) > 0) {
                discountAmount = totalAmount;
            }
        }

        order.setTotalAmount(totalAmount.subtract(discountAmount));
        order.setDiscountAmount(discountAmount);

        // 4. Tạo thông tin thanh toán
        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setAmount(order.getTotalAmount());
        payment.setStatus(PaymentTransactionStatus.PENDING);

        try {
            payment.setMethod(PaymentMethod.valueOf(request.getPaymentMethod().toUpperCase()));
        } catch (IllegalArgumentException e) {
            payment.setMethod(PaymentMethod.COD);
        }

        order.setPayment(payment);

        // 5. Tạo thông tin vận chuyển
        // Ưu tiên dùng địa chỉ đã lưu nếu có addressId, tránh tạo trùng lặp
        UserAddress shippingAddress;
        if (request.getAddressId() != null) {
            shippingAddress = userAddressRepository.findById(request.getAddressId())
                    .filter(addr -> addr.getUser() != null && addr.getUser().getUserId().equals(userId))
                    .orElseThrow(() -> new APIException("Địa chỉ không tồn tại hoặc không thuộc về bạn"));
        } else {
            // Tạo địa chỉ mới từ form checkout
            if (request.getFirstName() == null || request.getAddressLine() == null || request.getCity() == null) {
                throw new APIException("Vui lòng cung cấp đầy đủ thông tin địa chỉ giao hàng");
            }
            shippingAddress = new UserAddress();
            shippingAddress.setFullName(request.getFirstName() + " " + request.getLastName());
            shippingAddress.setPhone(request.getPhone());
            shippingAddress.setAddressLine(request.getAddressLine());
            shippingAddress.setWard(request.getWard() != null ? request.getWard() : "");
            shippingAddress.setDistrict(request.getDistrict() != null ? request.getDistrict() : "");
            shippingAddress.setCity(request.getCity());
            shippingAddress.setUser(user);
            shippingAddress = userAddressRepository.save(shippingAddress);
        }

        Shipping shipping = new Shipping();
        shipping.setOrder(order);
        shipping.setAddress(shippingAddress);
        shipping.setShippingMethod("Standard");
        shipping.setShippingFee(BigDecimal.ZERO);
        shipping.setStatus(ShippingStatus.PREPARING);
        order.setShipping(shipping);

        // 6. Lưu đơn hàng
        Order savedOrder = orderRepository.save(order);

        if (usedCoupon != null) {
            CouponUsage usage = new CouponUsage();
            usage.setCoupon(usedCoupon);
            usage.setUser(user);
            usage.setOrder(savedOrder);
            couponUsageRepository.save(usage);

            int currentCount = usedCoupon.getUsedCount() != null ? usedCoupon.getUsedCount() : 0;
            usedCoupon.setUsedCount(currentCount + 1);
            couponRepository.save(usedCoupon);
        }

        // 7. Xóa giỏ hàng sau khi đặt hàng thành công
        cartItemRepository.deleteAll(cart.getCartItems());
        cart.getCartItems().clear();
        // Không cần cartRepository.save() vì cart entity không thay đổi trường nào

        CustomerOrderDTO orderDTO = mapToDTO(savedOrder);
        try {
            messagingTemplate.convertAndSend("/topic/admin/orders", orderDTO);
        } catch (Exception e) {
            // Ignore websocket errors so they don't break the order placement
            System.err.println("Failed to send websocket message: " + e.getMessage());
        }

        return orderDTO;
    }

    // ==================== ĐẶT HÀNG KHÁCH VÃNG LAI ====================
    @Override
    @Transactional
    public CustomerOrderDTO placeGuestOrder(GuestPlaceOrderRequest request) {
        // 1. Tạo đơn hàng (không có user)
        Order order = new Order();
        order.setUser(null); // Khách vãng lai
        order.setStatus(OrderStatus.PENDING);
        order.setPaymentStatus(PaymentStatus.UNPAID);

        // 2. Chuyển items từ request → order items + tính tổng
        BigDecimal totalAmount = BigDecimal.ZERO;

        for (GuestPlaceOrderRequest.GuestCartItem guestItem : request.getItems()) {
            // Dùng pessimistic lock để tránh race condition đồng thời
            ProductVariant variant = productVariantRepository.findByIdForUpdate(guestItem.getVariantId())
                    .orElseThrow(() -> new APIException("Sản phẩm với variant ID " + guestItem.getVariantId() + " không tồn tại"));

            Product product = variant.getProduct();

            // Kiểm tra tồn kho
            if (variant.getStockQuantity() != null && variant.getStockQuantity() < guestItem.getQuantity()) {
                throw new APIException("Sản phẩm '" + product.getName() + "' không đủ số lượng trong kho");
            }

            BigDecimal price = variant.getSalePrice() != null ? variant.getSalePrice() :
                    (variant.getPrice() != null ? variant.getPrice() :
                    (product.getSalePrice() != null ? product.getSalePrice() : product.getPrice()));

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProductVariant(variant);
            orderItem.setProductName(product.getName());
            orderItem.setPrice(price);
            orderItem.setQuantity(guestItem.getQuantity());

            order.getOrderItems().add(orderItem);

            totalAmount = totalAmount.add(price.multiply(new BigDecimal(guestItem.getQuantity())));

            // Trừ tồn kho + ghi InventoryLog
            if (variant.getStockQuantity() != null) {
                variant.setStockQuantity(variant.getStockQuantity() - guestItem.getQuantity());
                productVariantRepository.save(variant);

                InventoryLog log = new InventoryLog();
                log.setProductVariant(variant);
                log.setChangeQuantity(-guestItem.getQuantity());
                log.setReason(InventoryReason.ORDER);
                inventoryLogRepository.save(log);
            }
        }

        BigDecimal discountAmount = BigDecimal.ZERO;
        Coupon usedCoupon = null;

        if (request.getCouponCode() != null && !request.getCouponCode().isBlank()) {
            usedCoupon = couponService.validateCoupon(request.getCouponCode(), totalAmount);
            
            if (usedCoupon.getDiscountType() == DiscountType.PERCENT) {
                discountAmount = totalAmount.multiply(usedCoupon.getDiscountValue()).divide(new BigDecimal("100"));
                if (usedCoupon.getMaxDiscount() != null && discountAmount.compareTo(usedCoupon.getMaxDiscount()) > 0) {
                    discountAmount = usedCoupon.getMaxDiscount();
                }
            } else if (usedCoupon.getDiscountType() == DiscountType.FIXED) {
                discountAmount = usedCoupon.getDiscountValue();
            }

            if (discountAmount.compareTo(totalAmount) > 0) {
                discountAmount = totalAmount;
            }
        }

        order.setTotalAmount(totalAmount.subtract(discountAmount));
        order.setDiscountAmount(discountAmount);

        // 3. Tạo thông tin thanh toán
        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setAmount(order.getTotalAmount());
        payment.setStatus(PaymentTransactionStatus.PENDING);

        try {
            payment.setMethod(PaymentMethod.valueOf(request.getPaymentMethod().toUpperCase()));
        } catch (IllegalArgumentException e) {
            payment.setMethod(PaymentMethod.COD);
        }

        order.setPayment(payment);

        // 4. Tạo thông tin vận chuyển cho khách vãng lai
        UserAddress guestAddress = new UserAddress();
        guestAddress.setFullName(request.getFirstName() + " " + request.getLastName());
        guestAddress.setPhone(request.getPhone());
        guestAddress.setAddressLine(request.getAddressLine());
        guestAddress.setWard(request.getWard() != null ? request.getWard() : "");
        guestAddress.setDistrict(request.getDistrict() != null ? request.getDistrict() : "");
        guestAddress.setCity(request.getCity());
        guestAddress.setUser(null); // Không gắn user
        guestAddress = userAddressRepository.save(guestAddress);

        Shipping shipping = new Shipping();
        shipping.setOrder(order);
        shipping.setAddress(guestAddress);
        shipping.setShippingMethod("Standard");
        shipping.setShippingFee(BigDecimal.ZERO);
        shipping.setStatus(ShippingStatus.PREPARING);

        // Lưu thông tin guest vào ghi chú
        order.setNote(String.format("GUEST ORDER | Email: %s | SĐT: %s | %s",
                request.getEmail(), request.getPhone(),
                request.getNote() != null ? request.getNote() : ""));

        order.setShipping(shipping);

        // 5. Lưu đơn hàng
        Order savedOrder = orderRepository.save(order);

        if (usedCoupon != null) {
            CouponUsage usage = new CouponUsage();
            usage.setCoupon(usedCoupon);
            usage.setUser(null);
            usage.setOrder(savedOrder);
            couponUsageRepository.save(usage);

            int currentCount = usedCoupon.getUsedCount() != null ? usedCoupon.getUsedCount() : 0;
            usedCoupon.setUsedCount(currentCount + 1);
            couponRepository.save(usedCoupon);
        }

        CustomerOrderDTO orderDTO = mapToDTO(savedOrder);
        try {
            messagingTemplate.convertAndSend("/topic/admin/orders", orderDTO);
        } catch (Exception e) {
            System.err.println("Failed to send websocket message: " + e.getMessage());
        }

        return orderDTO;
    }

    // ==================== DANH SÁCH ĐƠN HÀNG ====================
    @Override
    public List<CustomerOrderDTO> getMyOrders(Long userId) {
        List<Order> orders = orderRepository.findByUserUserIdOrderByCreatedAtDesc(userId);
        return orders.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    // ==================== CHI TIẾT ĐƠN HÀNG ====================
    @Override
    public CustomerOrderDTO getOrderDetail(Long userId, Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", orderId));

        // Guest order có user = null — kiểm tra null trước khi gọi getUserId()
        if (order.getUser() == null || !order.getUser().getUserId().equals(userId)) {
            throw new APIException("Bạn không có quyền xem đơn hàng này");
        }

        return mapToDTO(order);
    }

    // ==================== HỦY ĐƠN HÀNG ====================
    @Override
    @Transactional
    public void cancelOrder(Long userId, Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", orderId));

        // Guest order có user = null — kiểm tra null trước
        if (order.getUser() == null || !order.getUser().getUserId().equals(userId)) {
            throw new APIException("Bạn không có quyền hủy đơn hàng này");
        }

        if (order.getStatus() != OrderStatus.PENDING) {
            throw new APIException("Chỉ có thể hủy đơn hàng đang ở trạng thái 'Chờ xử lý'");
        }

        order.setStatus(OrderStatus.CANCELED);

        // Hoàn lại tồn kho + ghi InventoryLog
        for (OrderItem item : order.getOrderItems()) {
            if (item.getProductVariant() != null && item.getProductVariant().getStockQuantity() != null) {
                ProductVariant variant = item.getProductVariant();
                variant.setStockQuantity(variant.getStockQuantity() + item.getQuantity());
                productVariantRepository.save(variant);

                InventoryLog log = new InventoryLog();
                log.setProductVariant(variant);
                log.setChangeQuantity(item.getQuantity());
                log.setReason(InventoryReason.REFUND);
                log.setReferenceId("ORDER#" + orderId);
                inventoryLogRepository.save(log);
            }
        }

        orderRepository.save(order);
    }

    // ==================== MAPPER ====================
    // Dùng OrderMapperUtil dùng chung để tránh lặp code với AdminOrderService
    private CustomerOrderDTO mapToDTO(Order order) {
        return OrderMapperUtil.toCustomerDTO(order);
    }
}
