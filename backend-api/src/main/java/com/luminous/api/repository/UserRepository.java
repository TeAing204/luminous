package com.luminous.api.repository;

import com.luminous.api.enums.UserStatus;
import com.luminous.api.model.Role;
import com.luminous.api.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Boolean existsByEmail(String email);
    boolean existsByRole(Role role);
    List<User> findByRole(Role role);
    Optional<User> findByActivationToken(String activationToken);
    Optional<User> findByGoogleId(String googleId);

    @Query("SELECT u FROM User u WHERE LOWER(u.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<User> searchAllUsers(@Param("keyword") String keyword, Pageable pageable);

    Page<User> findByRoleNameNot(String roleName, Pageable pageable);

    @Query("SELECT u FROM User u WHERE u.role.name != :excludedRole AND (LOWER(u.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<User> searchStaff(@Param("excludedRole") String excludedRole, @Param("keyword") String keyword, Pageable pageable);

    Page<User> findByRoleName(String roleName, Pageable pageable);

    @Query("SELECT u FROM User u WHERE u.role.name = :roleName AND (LOWER(u.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(u.phone) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<User> searchCustomers(@Param("roleName") String roleName, @Param("keyword") String keyword, Pageable pageable);

    // Filter by status only
    @Query("SELECT u FROM User u WHERE u.role.name = :roleName AND u.status = :status")
    Page<User> findByRoleNameAndStatus(@Param("roleName") String roleName, @Param("status") UserStatus status, Pageable pageable);

    // Filter by keyword + status
    @Query("SELECT u FROM User u WHERE u.role.name = :roleName AND u.status = :status AND (LOWER(u.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(u.phone) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<User> searchCustomersWithStatus(@Param("roleName") String roleName, @Param("keyword") String keyword, @Param("status") UserStatus status, Pageable pageable);

    // ── Thống kê ──
    @Query("SELECT COUNT(u) FROM User u WHERE u.role.name = :roleName")
    long countByRoleName(@Param("roleName") String roleName);

    @Query("SELECT COUNT(u) FROM User u WHERE u.role.name = :roleName AND u.createdAt BETWEEN :from AND :to")
    long countNewCustomersInPeriod(@Param("roleName") String roleName,
                                   @Param("from") LocalDateTime from,
                                   @Param("to") LocalDateTime to);
}
