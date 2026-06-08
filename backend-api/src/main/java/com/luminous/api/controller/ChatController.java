package com.luminous.api.controller;

import com.luminous.api.enums.ChatSenderType;
import com.luminous.api.model.ChatMessage;
import com.luminous.api.model.ChatRoom;
import com.luminous.api.model.User;
import com.luminous.api.payload.ChatMessageDTO;
import com.luminous.api.payload.ChatRoomDTO;
import com.luminous.api.repository.ChatMessageRepository;
import com.luminous.api.repository.ChatRoomRepository;
import com.luminous.api.repository.UserRepository;
import com.luminous.api.security.service.UserDetailsImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequiredArgsConstructor
public class ChatController {

    private final ChatRoomRepository chatRoomRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    // ── Helper ──────────────────────────────────────────────────
    private Long getCurrentUserId() {
        UserDetailsImpl ud = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ud.getId();
    }

    private ChatMessageDTO toMessageDTO(ChatMessage msg) {
        return ChatMessageDTO.builder()
                .id(msg.getId())
                .roomId(msg.getRoom().getId())
                .senderType(msg.getSenderType().name())
                .content(msg.getContent())
                .isRead(msg.isRead())
                .sentAt(msg.getSentAt())
                .build();
    }

    private ChatRoomDTO toRoomDTO(ChatRoom room) {
        // Dùng query riêng để lấy tin nhắn mới nhất, tránh load toàn bộ messages
        String lastMsg = chatMessageRepository.findTopByRoomIdOrderBySentAtDesc(room.getId())
                .map(ChatMessage::getContent)
                .orElse(null);
        int unread = chatMessageRepository.countByRoomIdAndIsReadFalseAndSenderType(room.getId(), ChatSenderType.CUSTOMER);

        return ChatRoomDTO.builder()
                .id(room.getId())
                .userId(room.getUser().getUserId())
                .userName(room.getUser().getName())
                .userEmail(room.getUser().getEmail())
                .userAvatar(room.getUser().getAvatarUrl())
                .status(room.getStatus().name())
                .createdAt(room.getCreatedAt())
                .lastMessageAt(room.getLastMessageAt())
                .lastMessage(lastMsg)
                .unreadCount(unread)
                .build();
    }

    // ── REST: Customer ────────────────────────────────────────────

    /** Tạo hoặc lấy phòng chat của user đang đăng nhập */
    @PostMapping("/api/chat/rooms")
    @PreAuthorize("isAuthenticated()")
    @Transactional
    public ResponseEntity<ChatRoomDTO> getOrCreateRoom() {
        Long userId = getCurrentUserId();
        User user = userRepository.findById(userId).orElseThrow();

        ChatRoom room = chatRoomRepository.findByUserUserId(userId).orElseGet(() -> {
            ChatRoom r = ChatRoom.builder().user(user).build();
            return chatRoomRepository.save(r);
        });

        return ResponseEntity.ok(toRoomDTO(room));
    }

    /** Lấy lịch sử chat của phòng (customer chỉ xem phòng của mình) */
    @GetMapping("/api/chat/rooms/{roomId}/messages")
    @PreAuthorize("isAuthenticated()")
    @Transactional
    public ResponseEntity<List<ChatMessageDTO>> getMessages(@PathVariable Long roomId) {
        Long userId = getCurrentUserId();
        ChatRoom room = chatRoomRepository.findById(roomId).orElseThrow();

        // Kiểm tra quyền truy cập: customer chỉ được xem phòng của mình
        boolean isAdmin = SecurityContextHolder.getContext().getAuthentication()
                .getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_STAFF"));

        if (!isAdmin && !room.getUser().getUserId().equals(userId)) {
            return ResponseEntity.status(403).build();
        }

        // Đánh dấu tin nhắn từ admin là đã đọc (phía customer)
        if (!isAdmin) {
            chatMessageRepository.markAllAsRead(roomId, ChatSenderType.ADMIN);
        }

        List<ChatMessageDTO> messages = chatMessageRepository.findByRoomIdOrderBySentAtAsc(roomId)
                .stream().map(this::toMessageDTO).collect(Collectors.toList());

        return ResponseEntity.ok(messages);
    }

    // ── REST: Admin ───────────────────────────────────────────────

    /** Admin xem danh sách tất cả phòng chat */
    @GetMapping("/api/admin/chat/rooms")
    @PreAuthorize("hasRole('ADMIN') or hasRole('STAFF')")
    @Transactional
    public ResponseEntity<List<ChatRoomDTO>> getAllRooms() {
        List<ChatRoomDTO> rooms = chatRoomRepository.findAllByOrderByLastMessageAtDesc()
                .stream().map(this::toRoomDTO).collect(Collectors.toList());
        return ResponseEntity.ok(rooms);
    }

    /** Admin đánh dấu đã đọc tin nhắn trong phòng */
    @PostMapping("/api/admin/chat/rooms/{roomId}/read")
    @PreAuthorize("hasRole('ADMIN') or hasRole('STAFF')")
    @Transactional
    public ResponseEntity<Void> markRead(@PathVariable Long roomId) {
        chatMessageRepository.markAllAsRead(roomId, ChatSenderType.CUSTOMER);
        return ResponseEntity.ok().build();
    }

    // ── WebSocket: Gửi tin nhắn ───────────────────────────────────

    /**
     * Payload gửi lên: { roomId, content }
     * senderType KHÔNG còn được đọc từ client — tự xác định từ role của user đã xác thực.
     * Client gửi tới /app/chat.send
     */
    @MessageMapping("/chat.send")
    @Transactional
    public void handleMessage(@Payload Map<String, Object> payload, Principal principal) {
        Long roomId = Long.parseLong(payload.get("roomId").toString());
        String content = payload.get("content").toString();

        // Xác định senderType từ role của user đã xác thực, không tin tưởng client
        ChatSenderType senderType = resolveSenderType(principal);

        ChatRoom room = chatRoomRepository.findById(roomId).orElseThrow();

        // Lưu tin nhắn vào DB
        ChatMessage message = ChatMessage.builder()
                .room(room)
                .senderType(senderType)
                .content(content)
                .build();
        ChatMessage saved = chatMessageRepository.save(message);

        // Cập nhật thời gian tin nhắn cuối (chỉ set thủ công, không dùng @UpdateTimestamp)
        room.setLastMessageAt(LocalDateTime.now());
        chatRoomRepository.save(room);

        ChatMessageDTO dto = toMessageDTO(saved);

        // Gửi real-time đến khách hàng trong phòng đó
        messagingTemplate.convertAndSend("/topic/chat/" + roomId, dto);

        // Nếu là tin nhắn từ customer → thông báo cho Admin
        if (senderType == ChatSenderType.CUSTOMER) {
            ChatRoomDTO roomDTO = toRoomDTO(room);
            messagingTemplate.convertAndSend("/topic/admin/chat/new", roomDTO);
        }
    }

    /**
     * Xác định loại người gửi dựa trên Authentication của WebSocket session.
     * Admin/Staff → ADMIN, còn lại → CUSTOMER.
     */
    private ChatSenderType resolveSenderType(Principal principal) {
        if (principal instanceof Authentication auth) {
            boolean isAdmin = auth.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN")
                               || a.getAuthority().equals("ROLE_STAFF"));
            return isAdmin ? ChatSenderType.ADMIN : ChatSenderType.CUSTOMER;
        }
        // Fallback an toàn: nếu không xác định được → CUSTOMER
        return ChatSenderType.CUSTOMER;
    }
}
