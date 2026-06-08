package com.luminous.api.config;

import com.luminous.api.enums.UserStatus;
import com.luminous.api.model.Role;
import com.luminous.api.model.User;
import com.luminous.api.repository.RoleRepository;
import com.luminous.api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Value("${admin.default.email:admin@luminous.com}")
    private String adminEmail;

    @Value("${admin.default.password:admin123456}")
    private String adminPassword;

    @Value("${admin.default.name:System Admin}")
    private String adminName;

    @Override
    public void run(String... args) throws Exception {
        // 1. Seed Roles
        seedRoleIfNotExists("ADMIN", "Full system access.", true, List.of(
            "DASHBOARD_VIEW", "PRODUCTS_VIEW", "PRODUCTS_CREATE", "PRODUCTS_UPDATE", "PRODUCTS_DELETE",
            "USERS_VIEW", "USERS_CREATE", "USERS_UPDATE", "USERS_DELETE",
            "ORDERS_VIEW", "ORDERS_CREATE", "ORDERS_UPDATE", "ORDERS_DELETE"
        ));
        seedRoleIfNotExists("MANAGER", "Manage products and orders.", false, List.of(
            "DASHBOARD_VIEW", "PRODUCTS_VIEW", "ORDERS_VIEW"
        ));
        seedRoleIfNotExists("STAFF", "Operational access.", false, List.of(
            "DASHBOARD_VIEW"
        ));
        seedRoleIfNotExists("CUSTOMER", "Default role for newly registered users.", false, List.of());

        // 2. Kiểm tra xem đã có admin nào chưa
        if (!userRepository.existsByEmail(adminEmail)) {
            User admin = new User();
            admin.setName(adminName);
            admin.setEmail(adminEmail);
            admin.setPasswordHash(passwordEncoder.encode(adminPassword));
            
            Role adminRole = roleRepository.findByName("ADMIN").orElseThrow();
            admin.setRole(adminRole);
            admin.setStatus(UserStatus.ACTIVE);
            
            userRepository.save(admin);
            
            System.out.println("=========================================");
            System.out.println("Tạo tài khoản Admin tự động thành công:");
            System.out.println("Email: " + adminEmail);
            System.out.println("Password: " + adminPassword);
            System.out.println("=========================================");
        } else {
            System.out.println("Tài khoản admin mặc định (" + adminEmail + ") đã tồn tại.");
        }
    }
    private void seedRoleIfNotExists(String name, String desc, boolean isSystem, List<String> perms) {
        if (roleRepository.findByName(name).isEmpty()) {
            Role role = new Role();
            role.setName(name);
            role.setDescription(desc);
            role.setSystem(isSystem);
            role.setPermissions(new java.util.ArrayList<>(perms));
            roleRepository.save(role);
        }
    }
}
