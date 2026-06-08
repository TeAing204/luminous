package com.luminous.api.payload;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductVariantDTO {
    private Long variantId;

    @NotBlank(message = "SKU không được để trống")
    private String sku;

    @NotNull(message = "Giá biến thể không được để trống")
    private BigDecimal price;

    private BigDecimal salePrice;

    private Integer stockQuantity = 0;
    private String imageUrl;

    // Danh sách giá trị biến thể (VD: [{optionName: "Màu", valueName: "Đỏ"}, {optionName: "Dung tích", valueName: "30ml"}])
    private List<VariantValueDTO> variantValues = new ArrayList<>();
}
