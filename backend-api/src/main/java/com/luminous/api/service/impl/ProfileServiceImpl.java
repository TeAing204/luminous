package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;

import com.luminous.api.payload.request.PasswordChangeRequest;
import com.luminous.api.payload.request.ProfileUpdateRequest;
import com.luminous.api.exception.APIException;
import com.luminous.api.model.User;
import com.luminous.api.repository.UserRepository;
import com.luminous.api.payload.response.ProfileDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileServiceImpl implements ProfileService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public ProfileDTO getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new APIException("Không tìm thấy người dùng"));
        return toProfileDTO(user);
    }

    @Transactional
    public ProfileDTO updateProfile(Long userId, ProfileUpdateRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new APIException("Không tìm thấy người dùng"));
        user.setName(request.getName());
        user.setPhone(request.getPhone());
        user.setAvatarUrl(request.getAvatar());
        user.setBirthday(request.getBirthday());
        user.setGender(request.getGender());
        User updated = userRepository.save(user);
        return toProfileDTO(updated);
    }

    @Transactional
    public void changePassword(Long userId, PasswordChangeRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new APIException("Không tìm thấy người dùng"));

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPasswordHash())) {
            throw new APIException("Mật khẩu cũ không chính xác");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        user.setMustChangePassword(false);
        userRepository.save(user);
    }

    // ==================== HELPER: Manual mapping thay thế ModelMapper
    // ====================
    private ProfileDTO toProfileDTO(User user) {
        ProfileDTO dto = new ProfileDTO();
        dto.setUserId(user.getUserId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setAvatarUrl(user.getAvatarUrl());
        dto.setBirthday(user.getBirthday());
        dto.setGender(user.getGender());
        dto.setAuthProvider(user.getAuthProvider() != null ? user.getAuthProvider().name() : null);
        dto.setCreatedAt(user.getCreatedAt());
        return dto;
    }
}
