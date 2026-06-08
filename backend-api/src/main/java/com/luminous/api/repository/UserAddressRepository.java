package com.luminous.api.repository;

import com.luminous.api.model.UserAddress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserAddressRepository extends JpaRepository<UserAddress, Long> {
    List<UserAddress> findByUserUserId(Long userId);
    List<UserAddress> findByUser(com.luminous.api.model.User user);
    List<UserAddress> findByUserAndIsDefaultTrue(com.luminous.api.model.User user);
}
