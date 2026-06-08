package com.luminous.api.service.interfaces;

import com.luminous.api.payload.LoginRequest;
import com.luminous.api.payload.request.SignupRequest;
import com.luminous.api.payload.response.UserInfoResponse;
import org.springframework.http.ResponseCookie;

public interface AuthService {
    UserInfoResponse authenticateUser(LoginRequest loginRequest);
    ResponseCookie generateCookie(String email, boolean rememberMe);
    void registerUser(SignupRequest signupRequest);
    UserInfoResponse getCurrentUser();
    ResponseCookie cleanCookie();
    void activateAccount(String token);

    // OTP xác minh tài khoản
    void verifyAccount(String email, String code);
    void resendVerificationCode(String email);

    // Quên mật khẩu
    void forgotPassword(String email);
    void resetPassword(String email, String code, String newPassword);

    // Google OAuth2
    UserInfoResponse googleLogin(String googleCredential);

    // Refresh Token
    com.luminous.api.payload.response.TokenRefreshResponse refreshToken(com.luminous.api.payload.request.TokenRefreshRequest request);

    // Trích xuất email từ JWT token (dùng khi refresh cookie)
    String extractEmailFromToken(String token);
}
