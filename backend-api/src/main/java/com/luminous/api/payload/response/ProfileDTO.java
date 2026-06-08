package com.luminous.api.payload.response;

import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
public class ProfileDTO {
    private Long userId;
    private String name;
    private String email;
    private String phone;
    private String avatarUrl;
    private LocalDate birthday;
    private String gender;
    private String authProvider;
    private LocalDateTime createdAt;
}
