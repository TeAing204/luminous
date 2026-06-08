package com.luminous.api.repository;

import com.luminous.api.model.ProductEmbedding;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductEmbeddingRepository extends JpaRepository<ProductEmbedding, Long> {

    Optional<ProductEmbedding> findByProductProductId(Long productId);

    List<ProductEmbedding> findByEmbeddingVectorIsNotNull();

    void deleteByProductProductId(Long productId);
}
