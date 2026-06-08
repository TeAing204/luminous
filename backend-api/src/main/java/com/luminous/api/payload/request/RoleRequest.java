package com.luminous.api.payload.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;

@Data
public class RoleRequest {
    @NotBlank(message = "Tên vai trò không được để trống")
    private String name;

    private String description;
    private List<String> permissions;
}
