package com.luminous.api.payload;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductDTO {
    private Long productId;

    @NotBlank(message = "Tên sản phẩm không được để trống")
    @Size(min = 3, message = "Tên sản phẩm phải có ít nhất 3 ký tự")
    private String name;

    private String slug;
    private String description;
    private String shortDescription;
    private String fullDescription;

    @NotNull(message = "Giá sản phẩm không được để trống")
    private BigDecimal price;

    private BigDecimal salePrice;
    private String status;

    private Long brandId;
    private String brandName;
    private Long categoryId;
    private String categoryName;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Ảnh sản phẩm
    private List<ProductImageDTO> images = new ArrayList<>();

    // Biến thể sản phẩm
    @Valid
    private List<ProductVariantDTO> variants = new ArrayList<>();

    // Tổng tồn kho (tính từ tất cả variants)
    private Integer totalStock;
}
