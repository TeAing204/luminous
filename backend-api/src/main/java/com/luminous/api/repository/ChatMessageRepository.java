package com.luminous.api.repository;

import com.luminous.api.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findByRoomIdOrderBySentAtAsc(Long roomId);

    int countByRoomIdAndIsReadFalseAndSenderType(Long roomId, com.luminous.api.enums.ChatSenderType senderType);

    // Lấy tin nhắn mới nhất của phòng (tránh load toàn bộ messages khi build RoomDTO)
    java.util.Optional<ChatMessage> findTopByRoomIdOrderBySentAtDesc(Long roomId);

    @Modifying
    @Query("UPDATE ChatMessage m SET m.isRead = true WHERE m.room.id = :roomId AND m.isRead = false AND m.senderType = :senderType")
    void markAllAsRead(Long roomId, com.luminous.api.enums.ChatSenderType senderType);
}
