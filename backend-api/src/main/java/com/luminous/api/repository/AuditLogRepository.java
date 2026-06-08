package com.luminous.api.repository;

import com.luminous.api.model.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    Page<AuditLog> findByEntityNameContainingIgnoreCaseOrUserEmailContainingIgnoreCase(String entityName, String userEmail, Pageable pageable);

    // Lấy lịch sử thay đổi trạng thái đơn hàng theo orderId
    List<AuditLog> findByEntityNameAndEntityIdOrderByCreatedAtAsc(String entityName, String entityId);
}
