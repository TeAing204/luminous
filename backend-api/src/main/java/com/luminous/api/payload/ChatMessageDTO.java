package com.luminous.api.payload;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChatMessageDTO {
    private Long id;
    private Long roomId;
    private String senderType; // "CUSTOMER" or "ADMIN"
    private String content;
    private boolean isRead;
    private LocalDateTime sentAt;
}
