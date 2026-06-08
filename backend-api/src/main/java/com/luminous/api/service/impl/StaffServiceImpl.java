package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;

import com.luminous.api.payload.request.StaffRequest;
import com.luminous.api.payload.StaffDTO;
import com.luminous.api.payload.response.PagedResponse;
import com.luminous.api.enums.UserStatus;
import com.luminous.api.exception.APIException;
import com.luminous.api.model.Role;
import com.luminous.api.model.User;
import com.luminous.api.repository.RoleRepository;
import com.luminous.api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class StaffServiceImpl implements StaffService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmailService emailService;

    public PagedResponse<StaffDTO> getStaffList(String keyword, int pageNumber, int pageSize, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(pageNumber, pageSize, sort);

        Page<User> page;
        if (keyword != null && !keyword.trim().isEmpty()) {
            page = userRepository.searchStaff("CUSTOMER", keyword.trim(), pageable);
        } else {
            page = userRepository.findByRoleNameNot("CUSTOMER", pageable);
        }

        List<StaffDTO> content = page.getContent().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());

        PagedResponse<StaffDTO> response = new PagedResponse<>();
        response.setContent(content);
        response.setPageNumber(page.getNumber());
        response.setPageSize(page.getSize());
        response.setTotalElements(page.getTotalElements());
        response.setTotalPages(page.getTotalPages());
        response.setLastPage(page.isLast());
        return response;
    }

    public StaffDTO getStaffById(Long id) {
        User user = findStaffById(id);
        return mapToDTO(user);
    }

    @Transactional
    public StaffDTO createStaff(StaffRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new APIException("Email đã được sử dụng");
        }

        String rawPassword = request.getPassword();
        if (rawPassword == null || rawPassword.isEmpty()) {
            rawPassword = UUID.randomUUID().toString().substring(0, 8);
        }

        Role role = roleRepository.findById(request.getRoleId())
                .orElseThrow(() -> new APIException("Vai trò không hợp lệ"));

        if ("CUSTOMER".equals(role.getName())) {
            throw new APIException("Không thể chọn vai trò Customer cho nhân viên");
        }

        User staff = new User();
        staff.setName(request.getName());
        staff.setEmail(request.getEmail());
        staff.setPasswordHash(passwordEncoder.encode(rawPassword));
        staff.setPhone(request.getPhone());
        staff.setRole(role);
        staff.setStatus(UserStatus.PENDING);
        staff.setMustChangePassword(true);

        String token = UUID.randomUUID().toString();
        staff.setActivationToken(token);

        User savedStaff = userRepository.save(staff);
        emailService.sendActivationEmail(savedStaff.getEmail(), savedStaff.getName(), token, rawPassword);

        return mapToDTO(savedStaff);
    }

    @Transactional
    public StaffDTO updateStaff(Long id, StaffRequest request) {
        User staff = findStaffById(id);

        if (!staff.getEmail().equals(request.getEmail()) && userRepository.existsByEmail(request.getEmail())) {
            throw new APIException("Email đã được sử dụng by another account");
        }

        Role role = roleRepository.findById(request.getRoleId())
                .orElseThrow(() -> new APIException("Vai trò không hợp lệ"));

        if ("CUSTOMER".equals(role.getName())) {
            throw new APIException("Không thể giáng cấp nhân viên thành Customer");
        }
        
        Long currentUserId = getCurrentUserId();
        if (currentUserId != null && currentUserId.equals(id)) {
            throw new APIException("Bạn không thể tự chỉnh sửa quyền hạn hoặc thông tin của chính mình tại đây");
        }

        staff.setName(request.getName());
        staff.setEmail(request.getEmail());
        staff.setPhone(request.getPhone());
        staff.setRole(role);

        if (request.getStatus() != null) {
            try {
                staff.setStatus(UserStatus.valueOf(request.getStatus().toUpperCase()));
            } catch (IllegalArgumentException e) {
                // Ignore invalid status
            }
        }

        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            if ("FORCE_RESET".equals(request.getPassword())) {
                String newPassword = UUID.randomUUID().toString().substring(0, 8);
                staff.setPasswordHash(passwordEncoder.encode(newPassword));
                staff.setMustChangePassword(true);
                emailService.sendForceResetPasswordEmail(staff.getEmail(), staff.getName(), newPassword);
            } else {
                staff.setPasswordHash(passwordEncoder.encode(request.getPassword()));
            }
        }

        return mapToDTO(userRepository.save(staff));
    }

    @Transactional
    public void toggleStaffStatus(Long id) {
        Long currentUserId = getCurrentUserId();
        if (currentUserId != null && currentUserId.equals(id)) {
            throw new APIException("Bạn không thể tự khóa hoặc mở khóa tài khoản của chính mình");
        }

        User staff = findStaffById(id);
        if (staff.getStatus() == UserStatus.ACTIVE) {
            staff.setStatus(UserStatus.BANNED);
        } else {
            staff.setStatus(UserStatus.ACTIVE);
        }
        userRepository.save(staff);
    }

    // ==================== HELPERS ====================

    private User findStaffById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new APIException("Nhân viên không tồn tại"));
        if ("CUSTOMER".equals(user.getRole().getName())) {
            throw new APIException("ID này thuộc về Customer");
        }
        return user;
    }

    private StaffDTO mapToDTO(User user) {
        StaffDTO dto = new StaffDTO();
        dto.setId(user.getUserId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setAvatarUrl(user.getAvatarUrl());
        dto.setStatus(user.getStatus() != null ? user.getStatus().name() : null);
        dto.setRoleName(user.getRole() != null ? user.getRole().getName() : null);
        dto.setRoleId(user.getRole() != null ? user.getRole().getRoleId() : null);
        dto.setCreatedAt(user.getCreatedAt());
        return dto;
    }

    private Long getCurrentUserId() {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof com.luminous.api.security.service.UserDetailsImpl) {
            return ((com.luminous.api.security.service.UserDetailsImpl) auth.getPrincipal()).getId();
        }
        return null;
    }
}

