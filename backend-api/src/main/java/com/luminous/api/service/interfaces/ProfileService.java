package com.luminous.api.service.interfaces;

import com.luminous.api.payload.request.PasswordChangeRequest;
import com.luminous.api.payload.request.ProfileUpdateRequest;
import com.luminous.api.exception.APIException;
import com.luminous.api.model.User;
import com.luminous.api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.luminous.api.payload.response.ProfileDTO;

public interface ProfileService {
    public ProfileDTO getProfile(Long userId);
    public ProfileDTO updateProfile(Long userId, ProfileUpdateRequest request);
    public void changePassword(Long userId, PasswordChangeRequest request);
}
