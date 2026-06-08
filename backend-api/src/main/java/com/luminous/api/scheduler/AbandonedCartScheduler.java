package com.luminous.api.scheduler;

import com.luminous.api.model.Cart;
import com.luminous.api.repository.CartRepository;
import com.luminous.api.service.interfaces.EmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class AbandonedCartScheduler {

    private static final Logger log = LoggerFactory.getLogger(AbandonedCartScheduler.class);

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private EmailService emailService;

    @Value("${app.frontend.url:http://localhost:5174}")
    private String frontendUrl;

    /**
     * Chạy mỗi sáng 08:00.
     * Tìm giỏ hàng bỏ dở (> 24h chưa checkout) → gửi email nhắc nhở.
     * Track lastAbandonedEmailSentAt để không spam mỗi ngày.
     */
    @Scheduled(cron = "0 0 8 * * *")
    @Transactional
    public void sendAbandonedCartReminders() {
        LocalDateTime cutoff = LocalDateTime.now().minusHours(24);
        List<Cart> abandonedCarts = cartRepository.findAbandonedCarts(cutoff);

        log.info("[AbandonedCart] Tìm thấy {} giỏ hàng bỏ dở (cutoff: {})", abandonedCarts.size(), cutoff);

        int sentCount = 0;
        for (Cart cart : abandonedCarts) {
            try {
                if (cart.getUser() == null || cart.getUser().getEmail() == null) continue;
                if (cart.getCartItems() == null || cart.getCartItems().isEmpty()) continue;

                String toEmail = cart.getUser().getEmail();
                String name    = cart.getUser().getName() != null
                        ? cart.getUser().getName()
                        : cart.getUser().getEmail();
                String cartUrl = frontendUrl + "/cart";

                emailService.sendAbandonedCartEmail(toEmail, name, cart.getCartItems(), cartUrl);

                // Update timestamp để không gửi lại ngày mai nếu user vẫn chưa checkout
                cart.setLastAbandonedEmailSentAt(LocalDateTime.now());
                cartRepository.save(cart);

                sentCount++;
                log.info("[AbandonedCart] Đã gửi email tới: {}", toEmail);

            } catch (Exception e) {
                log.error("[AbandonedCart] Lỗi khi gửi email cho cart #{}: {}", cart.getCartId(), e.getMessage());
            }
        }

        log.info("[AbandonedCart] Hoàn thành: {}/{} email được gửi thành công", sentCount, abandonedCarts.size());
    }
}
