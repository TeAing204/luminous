package com.luminous.api.payload.response;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class AuditLogDTO {
    private Long id;
    private String userEmail;
    private String action;
    private String entityName;
    private String entityId;
    private String details;
    private LocalDateTime createdAt;
}
