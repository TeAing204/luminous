package com.luminous.api.payload.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PlaceOrderRequest {

    // === Dùng địa chỉ đã lưu (optional) ===
    // Nếu có addressId thì ưu tiên dùng địa chỉ đã có, không tạo mới
    private Long addressId;

    // === Thông tin liên lạc (dùng khi nhập địa chỉ mới) ===
    private String firstName;
    private String lastName;

    @NotBlank(message = "Email không được để trống")
    private String email;

    private String phone;

    // === Địa chỉ giao hàng (dùng khi addressId == null) ===
    private String city;
    private String district;
    private String ward;
    private String addressLine;

    // === Thanh toán ===
    @NotBlank(message = "Phương thức thanh toán không được để trống")
    private String paymentMethod; // COD, BANK_TRANSFER, VNPAY, MOMO

    // === Mã giảm giá (tùy chọn) ===
    private String couponCode;

    // === Ghi chú ===
    private String note;
}

