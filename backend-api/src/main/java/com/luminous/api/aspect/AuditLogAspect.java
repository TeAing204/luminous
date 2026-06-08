package com.luminous.api.aspect;

import com.luminous.api.annotation.LogActivity;
import com.luminous.api.model.AuditLog;
import com.luminous.api.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.lang.reflect.Method;

@Aspect
@Component
@RequiredArgsConstructor
public class AuditLogAspect {

    private final AuditLogRepository auditLogRepository;

    @AfterReturning(value = "@annotation(com.luminous.api.annotation.LogActivity)", returning = "result")
    public void logActivityAfter(JoinPoint joinPoint, Object result) {
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        Method method = signature.getMethod();
        LogActivity logActivity = method.getAnnotation(LogActivity.class);

        String userEmail = "System";
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated() && !authentication.getPrincipal().equals("anonymousUser")) {
            userEmail = authentication.getName();
        }

        AuditLog log = new AuditLog();
        log.setUserEmail(userEmail);
        log.setAction(logActivity.action());
        log.setEntityName(logActivity.entity());
        
        // Cố gắng trích xuất ID nếu method trả về DTO có id
        String entityId = extractIdFromResult(result);
        log.setEntityId(entityId);
        
        log.setDetails("Method: " + method.getName() + " executed successfully.");
        
        auditLogRepository.save(log);
    }
    
    private String extractIdFromResult(Object result) {
        if (result == null) return null;
        try {
            Method[] methods = result.getClass().getMethods();
            for (Method m : methods) {
                if ((m.getName().equals("getId") || m.getName().endsWith("Id")) && m.getParameterCount() == 0) {
                    Object idValue = m.invoke(result);
                    if (idValue != null) {
                        return idValue.toString();
                    }
                }
            }
        } catch (Exception e) {
            // Bỏ qua nếu có lỗi reflection
        }
        return null;
    }
}
