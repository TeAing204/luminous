package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.luminous.api.enums.AuthProvider;
import com.luminous.api.enums.UserStatus;
import com.luminous.api.exception.APIException;
import com.luminous.api.model.User;
import com.luminous.api.model.Role;
import com.luminous.api.repository.UserRepository;
import com.luminous.api.security.jwt.JwtUtils;
import com.luminous.api.payload.LoginRequest;
import com.luminous.api.payload.request.SignupRequest;
import com.luminous.api.payload.response.UserInfoResponse;
import com.luminous.api.security.service.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private com.luminous.api.repository.RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private EmailService emailService;

    @Autowired
    private RefreshTokenService refreshTokenService;

    @Value("${app.otp.expiration-minutes:5}")
    private int otpExpirationMinutes;

    @Value("${app.google.client-id:}")
    private String googleClientId;

    // ==================== ĐĂNG NHẬP ====================

    @Override
    public UserInfoResponse authenticateUser(LoginRequest loginRequest) {
        // Kiểm tra tài khoản PENDING trước khi authenticate
        User user = userRepository.findByEmail(loginRequest.getEmail()).orElse(null);
        if (user != null && user.getStatus() == UserStatus.PENDING) {
            throw new APIException("Tài khoản chưa được xác minh. Vui lòng kiểm tra email để nhập mã OTP.");
        }

        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            loginRequest.getEmail(),
                            loginRequest.getPassword()
                    )
            );
        } catch (AuthenticationException e) {
            throw new APIException("Email hoặc mật khẩu không đúng");
        }

        SecurityContextHolder.getContext().setAuthentication(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        long expiration = loginRequest.isRememberMe() ? 604800000L : 86400000L;

        String primaryRole = userDetails.getAuthorities().isEmpty() ? 
                "ROLE_CUSTOMER" : userDetails.getAuthorities().iterator().next().getAuthority();

        List<String> permissions = userDetails.getAuthorities().stream()
                .map(a -> a.getAuthority())
                .filter(a -> !a.startsWith("ROLE_"))
                .collect(Collectors.toList());

        // Tạo Refresh Token
        String refreshToken = refreshTokenService.createRefreshToken(userDetails.getId()).getToken();

        return new UserInfoResponse(
                userDetails.getId(),
                userDetails.getName(),
                userDetails.getEmail(),
                primaryRole,
                permissions,
                jwtUtils.generateTokenFromEmail(userDetails.getEmail(), expiration),
                refreshToken,
                user.getMustChangePassword()
        );
    }

    @Override
    public ResponseCookie generateCookie(String email, boolean rememberMe) {
        return jwtUtils.generateJwtCookie(email, rememberMe);
    }

    // ==================== ĐĂNG KÝ (với OTP xác minh) ====================

    @Override
    @Transactional
    public void registerUser(SignupRequest signupRequest) {
        if (userRepository.existsByEmail(signupRequest.getEmail())) {
            throw new APIException("Email đã được sử dụng!");
        }

        User user = new User();
        user.setName(signupRequest.getName());
        user.setEmail(signupRequest.getEmail());
        user.setPasswordHash(passwordEncoder.encode(signupRequest.getPassword()));
        user.setPhone(signupRequest.getPhone());
        user.setAuthProvider(AuthProvider.LOCAL);

        Role customerRole = roleRepository.findByName("CUSTOMER")
                .orElseThrow(() -> new APIException("Lỗi hệ thống: Không tìm thấy quyền mặc định"));
        user.setRole(customerRole);

        // Đặt trạng thái PENDING, chờ xác minh OTP
        user.setStatus(UserStatus.PENDING);

        // Tạo OTP 6 số
        String otpCode = generateOtp();
        user.setVerificationCode(otpCode);
        user.setVerificationCodeExpiry(LocalDateTime.now().plusMinutes(otpExpirationMinutes));

        userRepository.save(user);

        // Gửi email OTP
        emailService.sendVerificationOtp(signupRequest.getEmail(), signupRequest.getName(), otpCode);
    }

    // ==================== XÁC MINH TÀI KHOẢN (OTP) ====================

    @Override
    @Transactional
    public void verifyAccount(String email, String code) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new APIException("Email không tồn tại trong hệ thống"));

        if (user.getStatus() == UserStatus.ACTIVE) {
            throw new APIException("Tài khoản này đã được xác minh từ trước");
        }

        if (user.getVerificationCode() == null || !user.getVerificationCode().equals(code)) {
            throw new APIException("Mã OTP không chính xác");
        }

        if (user.getVerificationCodeExpiry() != null && user.getVerificationCodeExpiry().isBefore(LocalDateTime.now())) {
            throw new APIException("Mã OTP đã hết hạn. Vui lòng yêu cầu gửi lại mã mới.");
        }

        user.setStatus(UserStatus.ACTIVE);
        user.setVerificationCode(null);
        user.setVerificationCodeExpiry(null);
        userRepository.save(user);
    }

    // ==================== GỬI LẠI OTP ====================

    @Override
    @Transactional
    public void resendVerificationCode(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new APIException("Email không tồn tại trong hệ thống"));

        if (user.getStatus() == UserStatus.ACTIVE) {
            throw new APIException("Tài khoản này đã được xác minh");
        }

        String otpCode = generateOtp();
        user.setVerificationCode(otpCode);
        user.setVerificationCodeExpiry(LocalDateTime.now().plusMinutes(otpExpirationMinutes));
        userRepository.save(user);

        emailService.sendVerificationOtp(email, user.getName(), otpCode);
    }

    // ==================== QUÊN MẬT KHẨU ====================

    @Override
    @Transactional
    public void forgotPassword(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new APIException("Email không tồn tại trong hệ thống"));

        if (user.getAuthProvider() == AuthProvider.GOOGLE && user.getPasswordHash() == null) {
            throw new APIException("Tài khoản này được đăng ký qua Google. Vui lòng đăng nhập bằng Google.");
        }

        String otpCode = generateOtp();
        user.setResetPasswordCode(otpCode);
        user.setResetPasswordCodeExpiry(LocalDateTime.now().plusMinutes(otpExpirationMinutes));
        userRepository.save(user);

        emailService.sendResetPasswordOtp(email, user.getName(), otpCode);
    }

    // ==================== ĐẶT LẠI MẬT KHẨU ====================

    @Override
    @Transactional
    public void resetPassword(String email, String code, String newPassword) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new APIException("Email không tồn tại trong hệ thống"));

        if (user.getResetPasswordCode() == null || !user.getResetPasswordCode().equals(code)) {
            throw new APIException("Mã OTP không chính xác");
        }

        if (user.getResetPasswordCodeExpiry() != null && user.getResetPasswordCodeExpiry().isBefore(LocalDateTime.now())) {
            throw new APIException("Mã OTP đã hết hạn. Vui lòng yêu cầu gửi lại mã mới.");
        }

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        user.setResetPasswordCode(null);
        user.setResetPasswordCodeExpiry(null);
        userRepository.save(user);
    }

    // ==================== ĐĂNG NHẬP GOOGLE ====================

    @Override
    @Transactional
    public UserInfoResponse googleLogin(String googleCredential) {
        GoogleIdToken.Payload payload;
        try {
            GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(
                    new NetHttpTransport(), GsonFactory.getDefaultInstance())
                    .setAudience(Collections.singletonList(googleClientId))
                    .build();

            GoogleIdToken idToken = verifier.verify(googleCredential);
            if (idToken == null) {
                throw new APIException("Token Google không hợp lệ");
            }
            payload = idToken.getPayload();
        } catch (APIException e) {
            throw e;
        } catch (Exception e) {
            throw new APIException("Xác thực Google thất bại: " + e.getMessage());
        }

        String googleId = payload.getSubject();
        String email = payload.getEmail();
        String name = (String) payload.get("name");
        String avatarUrl = (String) payload.get("picture");

        // Tìm user theo googleId hoặc email
        User user = userRepository.findByGoogleId(googleId).orElse(null);
        if (user == null) {
            user = userRepository.findByEmail(email).orElse(null);
        }

        if (user == null) {
            // Tạo user mới từ Google
            user = new User();
            user.setName(name != null ? name : email);
            user.setEmail(email);
            user.setGoogleId(googleId);
            user.setAvatarUrl(avatarUrl);
            user.setAuthProvider(AuthProvider.GOOGLE);
            user.setStatus(UserStatus.ACTIVE);

            Role customerRole = roleRepository.findByName("CUSTOMER")
                    .orElseThrow(() -> new APIException("Lỗi hệ thống: Không tìm thấy quyền mặc định"));
            user.setRole(customerRole);

            userRepository.save(user);
        } else {
            // Cập nhật googleId nếu user đã có email nhưng chưa link Google
            if (user.getGoogleId() == null) {
                user.setGoogleId(googleId);
            }
            if (user.getAvatarUrl() == null && avatarUrl != null) {
                user.setAvatarUrl(avatarUrl);
            }
            // Đảm bảo tài khoản ACTIVE
            if (user.getStatus() == UserStatus.PENDING) {
                user.setStatus(UserStatus.ACTIVE);
                user.setVerificationCode(null);
                user.setVerificationCodeExpiry(null);
            }
            userRepository.save(user);
        }

        // Build response
        String primaryRole = user.getRole() != null ? "ROLE_" + user.getRole().getName() : "ROLE_CUSTOMER";

        List<String> permissions = new java.util.ArrayList<>();
        if (user.getRole() != null && user.getRole().getPermissions() != null) {
            permissions = user.getRole().getPermissions();
        }

        // Tạo Refresh Token
        String refreshToken = refreshTokenService.createRefreshToken(user.getUserId()).getToken();

        return new UserInfoResponse(
                user.getUserId(),
                user.getName(),
                user.getEmail(),
                primaryRole,
                permissions,
                jwtUtils.generateTokenFromEmail(user.getEmail(), 86400000L),
                refreshToken,
                user.getMustChangePassword()
        );
    }

    // ==================== LẤY USER HIỆN TẠI ====================

    @Override
    public UserInfoResponse getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()
                || authentication.getPrincipal().equals("anonymousUser")) {
            throw new APIException("Chưa đăng nhập hoặc phiên đã hết hạn");
        }

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        String primaryRole = userDetails.getAuthorities().isEmpty() ? 
                "ROLE_CUSTOMER" : userDetails.getAuthorities().iterator().next().getAuthority();

        List<String> permissions = userDetails.getAuthorities().stream()
                .map(a -> a.getAuthority())
                .filter(a -> !a.startsWith("ROLE_"))
                .collect(Collectors.toList());

        User user = userRepository.findById(userDetails.getId()).orElse(null);
        Boolean mustChangePassword = user != null ? user.getMustChangePassword() : false;

        return new UserInfoResponse(
                userDetails.getId(),
                userDetails.getName(),
                userDetails.getEmail(),
                primaryRole,
                permissions,
                mustChangePassword
        );
    }

    @Override
    public ResponseCookie cleanCookie() {
        return jwtUtils.getCleanCookie();
    }

    @Override
    @Transactional
    public void activateAccount(String token) {
        User user = userRepository.findByActivationToken(token)
                .orElseThrow(() -> new APIException("Mã kích hoạt không hợp lệ hoặc đã hết hạn"));

        if (user.getStatus() == UserStatus.ACTIVE) {
            throw new APIException("Tài khoản này đã được kích hoạt từ trước");
        }

        user.setStatus(UserStatus.ACTIVE);
        user.setActivationToken(null);
        userRepository.save(user);
    }

    // ==================== REFRESH TOKEN ====================

    @Override
    public com.luminous.api.payload.response.TokenRefreshResponse refreshToken(com.luminous.api.payload.request.TokenRefreshRequest request) {
        String requestRefreshToken = request.getRefreshToken();

        return refreshTokenService.findByToken(requestRefreshToken)
                .map(refreshTokenService::verifyExpiration)
                .map(com.luminous.api.model.RefreshToken::getUser)
                .map(user -> {
                    String token = jwtUtils.generateTokenFromEmail(user.getEmail(), 86400000L);
                    return new com.luminous.api.payload.response.TokenRefreshResponse(token, requestRefreshToken);
                })
                .orElseThrow(() -> new APIException("Refresh token không tìm thấy trong cơ sở dữ liệu!"));
    }

    // ==================== HELPER ====================

    private String generateOtp() {
        java.security.SecureRandom secureRandom = new java.security.SecureRandom();
        int otp = 100000 + secureRandom.nextInt(900000); // 6 chữ số
        return String.valueOf(otp);
    }

    @Override
    public String extractEmailFromToken(String token) {
        return jwtUtils.getEmailFromJwtToken(token);
    }
}
