package com.luminous.api.payload.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GuestPlaceOrderRequest {

    // === Thông tin liên lạc ===
    @NotBlank(message = "Họ không được để trống")
    private String firstName;

    @NotBlank(message = "Tên không được để trống")
    private String lastName;

    @NotBlank(message = "Email không được để trống")
    private String email;

    @NotBlank(message = "Số điện thoại không được để trống")
    private String phone;

    // === Địa chỉ giao hàng ===
    @NotBlank(message = "Tỉnh/Thành phố không được để trống")
    private String city;

    private String district;

    private String ward;

    @NotBlank(message = "Địa chỉ chi tiết không được để trống")
    private String addressLine;

    // === Thanh toán ===
    @NotBlank(message = "Phương thức thanh toán không được để trống")
    private String paymentMethod;

    // === Mã giảm giá (tùy chọn) ===
    private String couponCode;

    // === Ghi chú ===
    private String note;

    // === Danh sách sản phẩm từ giỏ hàng local ===
    @NotEmpty(message = "Giỏ hàng không được trống")
    @Valid
    private List<GuestCartItem> items;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GuestCartItem {
        @NotNull(message = "Mã sản phẩm không được để trống")
        private Long variantId;

        @NotNull(message = "Số lượng không được để trống")
        private Integer quantity;
    }
}
