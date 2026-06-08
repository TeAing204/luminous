package com.luminous.api.service.interfaces;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

public interface EmailService {
    public void sendVerificationOtp(String toEmail, String name, String otpCode);
    public void sendResetPasswordOtp(String toEmail, String name, String otpCode);
    public void sendActivationEmail(String toEmail, String name, String token, String rawPassword);
    public void sendContactEmail(String name, String email, String phone, String message);
    public void sendForceResetPasswordEmail(String toEmail, String name, String newPassword);
    public void sendAbandonedCartEmail(String toEmail, String name, java.util.List<com.luminous.api.model.CartItem> items, String cartUrl);
}
