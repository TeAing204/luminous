package com.luminous.api.repository;

import com.luminous.api.model.Notification;
import com.luminous.api.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    
    // Lấy thông báo của user (mới nhất xếp trước)
    Page<Notification> findByUserOrderByCreatedAtDesc(User user, Pageable pageable);
    
    // Lấy tất cả thông báo của user chưa đọc
    List<Notification> findByUserAndIsReadFalseOrderByCreatedAtDesc(User user);
    
    // Đếm số lượng chưa đọc
    long countByUserAndIsReadFalse(User user);
    
    // Đánh dấu tất cả là đã đọc
    @Modifying
    @Query("UPDATE Notification n SET n.isRead = true WHERE n.user = :user AND n.isRead = false")
    int markAllAsReadByUser(User user);
}
