package com.luminous.api.payload;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StaffDTO {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String avatarUrl;
    private String status;
    private String roleName;
    private Long roleId;
    private LocalDateTime createdAt;
}
