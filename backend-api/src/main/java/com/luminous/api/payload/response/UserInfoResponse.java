package com.luminous.api.payload.response;

import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
public class UserInfoResponse {
    private Long id;
    private String name;
    private String email;
    private String role;
    private List<String> permissions = new ArrayList<>();
    private String token;
    private String refreshToken;
    private Boolean mustChangePassword;

    public UserInfoResponse(Long id, String name, String email, String role, List<String> permissions) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.role = role;
        this.permissions = permissions != null ? permissions : new ArrayList<>();
    }

    public UserInfoResponse(Long id, String name, String email, String role, List<String> permissions, Boolean mustChangePassword) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.role = role;
        this.permissions = permissions != null ? permissions : new ArrayList<>();
        this.mustChangePassword = mustChangePassword;
    }

    public UserInfoResponse(Long id, String name, String email, String role, List<String> permissions, String token, String refreshToken, Boolean mustChangePassword) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.role = role;
        this.permissions = permissions != null ? permissions : new ArrayList<>();
        this.token = token;
        this.refreshToken = refreshToken;
        this.mustChangePassword = mustChangePassword;
    }
}
