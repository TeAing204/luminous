package com.luminous.api.service.interfaces;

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

public interface StaffService {
    public PagedResponse<StaffDTO> getStaffList(String keyword, int pageNumber, int pageSize, String sortBy, String sortDir);
    public StaffDTO getStaffById(Long id);
    public StaffDTO createStaff(StaffRequest request);
    public StaffDTO updateStaff(Long id, StaffRequest request);
    public void toggleStaffStatus(Long id);
}
