package com.luminous.api.service.interfaces;

import com.luminous.api.enums.NotificationType;
import com.luminous.api.model.User;
import com.luminous.api.payload.NotificationDTO;
import org.springframework.data.domain.Page;

import java.util.List;

public interface NotificationService {
    NotificationDTO sendNotification(User user, String title, String content, NotificationType type, Long referenceId);
    void sendNotificationToRole(String roleName, String title, String content, NotificationType type, Long referenceId);
    void sendNotificationToAllUsers(String title, String content, NotificationType type, Long referenceId);
    
    Page<NotificationDTO> getUserNotifications(String email, int page, int size);
    List<NotificationDTO> getUnreadNotifications(String email);
    long countUnread(String email);
    
    void markAsRead(Long notificationId, String email);
    void markAllAsRead(String email);
}
