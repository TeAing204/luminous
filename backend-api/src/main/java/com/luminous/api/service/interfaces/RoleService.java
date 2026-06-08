package com.luminous.api.service.interfaces;

import com.luminous.api.payload.request.RoleRequest;
import com.luminous.api.exception.APIException;
import com.luminous.api.model.Role;
import com.luminous.api.repository.RoleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface RoleService {
    public List<Role> getAllRoles();
    public Role getRoleById(Long id);
    public Role createRole(RoleRequest request);
    public Role updateRole(Long id, RoleRequest request);
    public Role updateRolePermissions(Long id, List<String> permissions);
    public void deleteRole(Long id);
}
