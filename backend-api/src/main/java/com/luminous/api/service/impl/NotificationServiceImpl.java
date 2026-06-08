package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;

import com.luminous.api.enums.NotificationType;
import com.luminous.api.exception.ResourceNotFoundException;
import com.luminous.api.model.Notification;
import com.luminous.api.model.Role;
import com.luminous.api.model.User;
import com.luminous.api.payload.NotificationDTO;
import com.luminous.api.repository.NotificationRepository;
import com.luminous.api.repository.RoleRepository;
import com.luminous.api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationServiceImpl implements NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private RoleRepository roleRepository;
    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Override
    @Transactional
    public NotificationDTO sendNotification(User user, String title, String content, NotificationType type, Long referenceId) {
        Notification notification = Notification.builder()
                .user(user)
                .title(title)
                .content(content)
                .type(type)
                .referenceId(referenceId)
                .isRead(false)
                .build();
                
        notification = notificationRepository.save(notification);
        NotificationDTO dto = NotificationDTO.fromEntity(notification);
        
        // Push notification via WebSocket
        messagingTemplate.convertAndSend("/topic/notifications/" + user.getEmail(), dto);
        
        return dto;
    }

    @Override
    @Transactional
    public void sendNotificationToRole(String roleName, String title, String content, NotificationType type, Long referenceId) {
        Role role = roleRepository.findByName(roleName)
                .orElseThrow(() -> new ResourceNotFoundException("Role", "name", roleName));
                
        List<User> users = userRepository.findByRole(role);
        
        List<Notification> notifications = users.stream().map(user -> Notification.builder()
                .user(user)
                .title(title)
                .content(content)
                .type(type)
                .referenceId(referenceId)
                .isRead(false)
                .build()).collect(Collectors.toList());
                
        List<Notification> savedNotifications = notificationRepository.saveAll(notifications);
        
        // Push notifications via WebSocket
        savedNotifications.forEach(notification -> {
            NotificationDTO dto = NotificationDTO.fromEntity(notification);
            messagingTemplate.convertAndSend("/topic/notifications/" + notification.getUser().getEmail(), dto);
        });
    }

    @Override
    @Transactional
    public void sendNotificationToAllUsers(String title, String content, NotificationType type, Long referenceId) {
        // Xử lý theo batch để tránh OutOfMemoryError khi có nhiều user
        int pageSize = 500;
        int page = 0;
        org.springframework.data.domain.Page<User> userPage;

        do {
            userPage = userRepository.findAll(
                org.springframework.data.domain.PageRequest.of(page, pageSize)
            );

            List<Notification> notifications = userPage.getContent().stream()
                    .map(user -> Notification.builder()
                            .user(user)
                            .title(title)
                            .content(content)
                            .type(type)
                            .referenceId(referenceId)
                            .isRead(false)
                            .build())
                    .collect(Collectors.toList());

            List<Notification> savedNotifications = notificationRepository.saveAll(notifications);
            
            // Push notifications via WebSocket
            savedNotifications.forEach(notification -> {
                NotificationDTO dto = NotificationDTO.fromEntity(notification);
                messagingTemplate.convertAndSend("/topic/notifications/" + notification.getUser().getEmail(), dto);
            });
            
            page++;
        } while (userPage.hasNext());
    }

    @Override
    public Page<NotificationDTO> getUserNotifications(String email, int page, int size) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
                
        Pageable pageable = PageRequest.of(page, size);
        Page<Notification> notifications = notificationRepository.findByUserOrderByCreatedAtDesc(user, pageable);
        
        return notifications.map(NotificationDTO::fromEntity);
    }

    @Override
    public List<NotificationDTO> getUnreadNotifications(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
                
        return notificationRepository.findByUserAndIsReadFalseOrderByCreatedAtDesc(user)
                .stream()
                .map(NotificationDTO::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    public long countUnread(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
        return notificationRepository.countByUserAndIsReadFalse(user);
    }

    @Override
    @Transactional
    public void markAsRead(Long notificationId, String email) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification", "id", notificationId));
                
        if (!notification.getUser().getEmail().equals(email)) {
            throw new RuntimeException("Unauthorized to access this notification");
        }
        
        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Override
    @Transactional
    public void markAllAsRead(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
                
        notificationRepository.markAllAsReadByUser(user);
    }
}
