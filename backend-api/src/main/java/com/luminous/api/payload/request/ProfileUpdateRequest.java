package com.luminous.api.payload.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ProfileUpdateRequest {
    @NotBlank(message = "Tên không được để trống")
    private String name;

    private String phone;
    private String avatar;
    private java.time.LocalDate birthday;
    private String gender;
}
