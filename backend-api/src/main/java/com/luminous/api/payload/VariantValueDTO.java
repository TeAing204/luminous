package com.luminous.api.payload;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VariantValueDTO {
    private Long valueId;
    private String optionName;  // VD: "Màu sắc", "Dung tích"
    private String valueName;   // VD: "Đỏ tươi", "50ml"
    private Long optionId;
}
