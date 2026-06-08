package com.luminous.api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.luminous.api.model.StoreSetting;

@Repository
public interface StoreSettingRepository extends JpaRepository<StoreSetting, Long> {
}
