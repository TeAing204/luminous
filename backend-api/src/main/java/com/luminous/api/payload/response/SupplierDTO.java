package com.luminous.api.payload.response;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class SupplierDTO {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String address;
    private boolean isActive;
    private LocalDateTime createdAt;
}
