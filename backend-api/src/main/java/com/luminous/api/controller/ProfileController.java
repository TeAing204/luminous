package com.luminous.api.controller;

import com.luminous.api.payload.request.PasswordChangeRequest;
import com.luminous.api.payload.request.ProfileUpdateRequest;
import com.luminous.api.payload.response.ProfileDTO;
import com.luminous.api.payload.MessageResponse;
import com.luminous.api.security.service.UserDetailsImpl;
import com.luminous.api.service.interfaces.ProfileService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    @Autowired
    private ProfileService profileService;

    private Long getCurrentUserId() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userDetails.getId();
    }

    @GetMapping
    public ResponseEntity<ProfileDTO> getMyProfile() {
        return ResponseEntity.ok(profileService.getProfile(getCurrentUserId()));
    }

    @PutMapping
    public ResponseEntity<ProfileDTO> updateProfile(@Valid @RequestBody ProfileUpdateRequest request) {
        return ResponseEntity.ok(profileService.updateProfile(getCurrentUserId(), request));
    }

    @PutMapping("/password")
    public ResponseEntity<?> changePassword(@Valid @RequestBody PasswordChangeRequest request) {
        profileService.changePassword(getCurrentUserId(), request);
        return ResponseEntity.ok(new MessageResponse("Đổi mật khẩu thành công!"));
    }
}
