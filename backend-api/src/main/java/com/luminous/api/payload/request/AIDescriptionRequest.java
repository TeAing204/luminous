package com.luminous.api.payload.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class AIDescriptionRequest {

    @NotBlank(message = "Tên sản phẩm không được để trống")
    private String productName;

    private String categoryName;
    private String brandName;
    private BigDecimal price;
}
