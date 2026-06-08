package com.luminous.api.payload;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CategoryDTO {
    private Long categoryId;

    @NotBlank(message = "Tên danh mục không được để trống")
    @Size(min = 2, message = "Tên danh mục phải có ít nhất 2 ký tự")
    private String name;

    private String slug;
    private Long parentId;
    private String parentName;
    private List<CategoryDTO> children = new ArrayList<>();
}
