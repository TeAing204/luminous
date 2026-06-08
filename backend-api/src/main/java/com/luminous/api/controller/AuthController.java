package com.luminous.api.controller;

import com.luminous.api.payload.LoginRequest;
import com.luminous.api.payload.request.*;
import com.luminous.api.payload.MessageResponse;
import com.luminous.api.payload.response.UserInfoResponse;
import com.luminous.api.service.interfaces.AuthService;
import com.luminous.api.service.interfaces.RefreshTokenService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private RefreshTokenService refreshTokenService;

    // URL frontend — đọc từ config, không hardcode
    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    // ==================== ĐĂNG NHẬP ====================
    @PostMapping("/signin")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        UserInfoResponse userInfo = authService.authenticateUser(loginRequest);
        ResponseCookie jwtCookie = authService.generateCookie(userInfo.getEmail(), loginRequest.isRememberMe());

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, jwtCookie.toString())
                .body(userInfo);
    }

    // ==================== ĐĂNG KÝ ====================
    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@Valid @RequestBody SignupRequest signupRequest) {
        authService.registerUser(signupRequest);
        return ResponseEntity.ok(new MessageResponse("Đăng ký thành công! Vui lòng kiểm tra email để nhập mã xác minh."));
    }

    // ==================== XÁC MINH OTP (ĐĂNG KÝ) ====================
    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@Valid @RequestBody VerifyOtpRequest request) {
        authService.verifyAccount(request.getEmail(), request.getCode());
        return ResponseEntity.ok(new MessageResponse("Xác minh tài khoản thành công! Bạn có thể đăng nhập ngay."));
    }

    // ==================== GỬI LẠI OTP ====================
    @PostMapping("/resend-otp")
    public ResponseEntity<?> resendOtp(@Valid @RequestBody ResendOtpRequest request) {
        authService.resendVerificationCode(request.getEmail());
        return ResponseEntity.ok(new MessageResponse("Mã xác minh mới đã được gửi tới email của bạn."));
    }

    // ==================== QUÊN MẬT KHẨU ====================
    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        authService.forgotPassword(request.getEmail());
        return ResponseEntity.ok(new MessageResponse("Mã OTP đặt lại mật khẩu đã được gửi tới email của bạn."));
    }

    // ==================== ĐẶT LẠI MẬT KHẨU ====================
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request.getEmail(), request.getCode(), request.getNewPassword());
        return ResponseEntity.ok(new MessageResponse("Đặt lại mật khẩu thành công! Bạn có thể đăng nhập với mật khẩu mới."));
    }

    // ==================== ĐĂNG NHẬP GOOGLE ====================
    @PostMapping("/google")
    public ResponseEntity<?> googleLogin(@Valid @RequestBody GoogleLoginRequest request) {
        UserInfoResponse userInfo = authService.googleLogin(request.getCredential());
        ResponseCookie jwtCookie = authService.generateCookie(userInfo.getEmail(), false);

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, jwtCookie.toString())
                .body(userInfo);
    }

    // ==================== REFRESH TOKEN ====================
    @PostMapping("/refresh-token")
    public ResponseEntity<?> refreshtoken(@Valid @RequestBody TokenRefreshRequest request) {
        com.luminous.api.payload.response.TokenRefreshResponse response = authService.refreshToken(request);

        // Dùng authService.generateCookie() để nhất quán và có đủ security flags
        ResponseCookie jwtCookie = authService.generateCookie(
                authService.extractEmailFromToken(response.getAccessToken()), false);

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, jwtCookie.toString())
                .body(response);
    }

    // ==================== LẤY THÔNG TIN USER ĐANG ĐĂNG NHẬP ====================
    @GetMapping("/user")
    public ResponseEntity<UserInfoResponse> getUserDetails() {
        UserInfoResponse userInfo = authService.getCurrentUser();
        return ResponseEntity.ok(userInfo);
    }

    // ==================== ĐĂNG XUẤT ====================
    @PostMapping("/signout")
    public ResponseEntity<?> signoutUser() {
        try {
            UserInfoResponse userInfo = authService.getCurrentUser();
            refreshTokenService.deleteByUserId(userInfo.getId());
        } catch (Exception e) {
            // ignore if already logged out or expired
        }

        ResponseCookie cookie = authService.cleanCookie();
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(new MessageResponse("Đăng xuất thành công!"));
    }

    // ==================== KÍCH HOẠT TÀI KHOẢN (qua link - cho nhân viên) ====================
    @GetMapping("/activate")
    public ResponseEntity<String> activateAccount(@RequestParam String token) {
        try {
            authService.activateAccount(token);
            String html = "<div style=\"font-family: Arial, sans-serif; text-align: center; margin-top: 50px;\">" +
                          "<h2 style=\"color: #4CAF50;\">Tài khoản được kích hoạt thành công!</h2>" +
                          "<p>Bây giờ bạn có thể đăng nhập vào hệ thống Luminous Executive.</p>" +
                          "<a href=\"" + frontendUrl + "/login\" style=\"display: inline-block; padding: 10px 20px; background-color: #ff87bc; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px;\">Đến trang Đăng nhập</a>" +
                          "</div>";
            return ResponseEntity.ok().header(HttpHeaders.CONTENT_TYPE, "text/html; charset=UTF-8").body(html);
        } catch (Exception e) {
            String errorHtml = "<div style=\"font-family: Arial, sans-serif; text-align: center; margin-top: 50px;\">" +
                               "<h2 style=\"color: #f44336;\">Kích hoạt thất bại</h2>" +
                               "<p>" + e.getMessage() + "</p>" +
                               "</div>";
            return ResponseEntity.badRequest().header(HttpHeaders.CONTENT_TYPE, "text/html; charset=UTF-8").body(errorHtml);
        }
    }
}
