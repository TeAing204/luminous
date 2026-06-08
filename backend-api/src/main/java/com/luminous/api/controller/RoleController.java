package com.luminous.api.controller;

import com.luminous.api.payload.request.RoleRequest;
import com.luminous.api.model.Role;
import com.luminous.api.service.interfaces.RoleService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/roles")
@PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('ROLES_VIEW', 'ROLES_CREATE', 'USERS_VIEW', 'STAFF_VIEW')")
public class RoleController {

    @Autowired
    private RoleService roleService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('USERS_VIEW', 'STAFF_VIEW', 'ROLES_VIEW')")
    public ResponseEntity<List<Role>> getAllRoles() {
        return ResponseEntity.ok(roleService.getAllRoles());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('USERS_VIEW', 'STAFF_VIEW', 'ROLES_VIEW')")
    public ResponseEntity<Role> getRoleById(@PathVariable Long id) {
        return ResponseEntity.ok(roleService.getRoleById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('USERS_CREATE', 'STAFF_CREATE', 'ROLES_CREATE')")
    public ResponseEntity<Role> createRole(@Valid @RequestBody RoleRequest request) {
        return ResponseEntity.ok(roleService.createRole(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('USERS_UPDATE', 'STAFF_UPDATE', 'ROLES_UPDATE')")
    public ResponseEntity<Role> updateRole(@PathVariable Long id, @Valid @RequestBody RoleRequest request) {
        return ResponseEntity.ok(roleService.updateRole(id, request));
    }

    @PutMapping("/{id}/permissions")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('USERS_UPDATE', 'STAFF_UPDATE', 'ROLES_UPDATE')")
    public ResponseEntity<Role> updateRolePermissions(@PathVariable Long id, @RequestBody Map<String, List<String>> request) {
        List<String> permissions = request.get("permissions");
        return ResponseEntity.ok(roleService.updateRolePermissions(id, permissions));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('USERS_DELETE', 'STAFF_DELETE', 'ROLES_DELETE')")
    public ResponseEntity<Void> deleteRole(@PathVariable Long id) {
        roleService.deleteRole(id);
        return ResponseEntity.ok().build();
    }
}
