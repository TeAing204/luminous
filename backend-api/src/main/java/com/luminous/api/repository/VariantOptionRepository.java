package com.luminous.api.repository;

import com.luminous.api.model.VariantOption;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface VariantOptionRepository extends JpaRepository<VariantOption, Long> {
    Optional<VariantOption> findByNameIgnoreCase(String name);
}
