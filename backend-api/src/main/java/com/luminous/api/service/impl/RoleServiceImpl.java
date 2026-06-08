package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;

import com.luminous.api.payload.request.RoleRequest;
import com.luminous.api.exception.APIException;
import com.luminous.api.model.Role;
import com.luminous.api.repository.RoleRepository;
import com.luminous.api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RoleServiceImpl implements RoleService {

    @Autowired
    private RoleRepository roleRepository;
    
    @Autowired
    private UserRepository userRepository;

    public List<Role> getAllRoles() {
        return roleRepository.findAll();
    }

    public Role getRoleById(Long id) {
        return roleRepository.findById(id)
                .orElseThrow(() -> new APIException("Vai trò không tồn tại"));
    }

    @Transactional
    public Role createRole(RoleRequest request) {
        if (roleRepository.findByName(request.getName()).isPresent()) {
            throw new APIException("Tên vai trò đã tồn tại");
        }
        Role role = new Role();
        role.setName(request.getName());
        role.setDescription(request.getDescription());
        role.setSystem(false); // Only seeder or sysadmin can mark as true usually, default false
        role.setPermissions(request.getPermissions() != null ? request.getPermissions() : new java.util.ArrayList<>());
        
        return roleRepository.save(role);
    }

    @Transactional
    public Role updateRole(Long id, RoleRequest request) {
        Role role = getRoleById(id);
        
        if (role.isSystem() && !role.getName().equals(request.getName())) {
            throw new APIException("Không thể đổi tên của vai trò hệ thống");
        }

        // Check name clash
        if (!role.getName().equals(request.getName()) && roleRepository.findByName(request.getName()).isPresent()) {
            throw new APIException("Tên vai trò đã tồn tại");
        }

        role.setName(request.getName());
        role.setDescription(request.getDescription());
        
        if (request.getPermissions() != null) {
            role.setPermissions(request.getPermissions());
        }

        return roleRepository.save(role);
    }

    @Transactional
    public Role updateRolePermissions(Long id, List<String> permissions) {
        Role role = getRoleById(id);
        if (permissions != null) {
            role.setPermissions(permissions);
        } else {
            role.setPermissions(new java.util.ArrayList<>());
        }
        return roleRepository.save(role);
    }

    @Transactional
    public void deleteRole(Long id) {
        Role role = getRoleById(id);
        if (role.isSystem()) {
            throw new APIException("Không thể xóa vai trò hệ thống");
        }
        if (userRepository.existsByRole(role)) {
            throw new APIException("Không thể xóa vai trò đang có nhân viên sử dụng");
        }
        roleRepository.delete(role);
    }
}

