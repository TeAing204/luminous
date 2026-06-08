package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailServiceImpl implements EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:admin@luminous.com}")
    private String fromEmail;

    // ==================== OTP XÁC MINH TÀI KHOẢN ====================

    @Async
    public void sendVerificationOtp(String toEmail, String name, String otpCode) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Luminous Cosmetics - Mã xác minh tài khoản");

            String content = "<div style=\"font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1);\">"
                    + "<div style=\"background: linear-gradient(135deg, #ff87bc, #f06292); padding: 40px 30px; text-align: center;\">"
                    + "<h1 style=\"color: white; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;\">Luminous Cosmetics</h1>"
                    + "<p style=\"color: rgba(255,255,255,0.9); margin: 8px 0 0; font-size: 14px;\">Xác minh tài khoản của bạn</p>"
                    + "</div>"
                    + "<div style=\"padding: 40px 30px;\">"
                    + "<h2 style=\"color: #333; margin: 0 0 15px; font-size: 22px;\">Xin chào " + name + ",</h2>"
                    + "<p style=\"color: #666; line-height: 1.6; margin: 0 0 25px; font-size: 15px;\">Cảm ơn bạn đã đăng ký tài khoản tại Luminous Cosmetics. Vui lòng sử dụng mã OTP bên dưới để xác minh tài khoản:</p>"
                    + "<div style=\"background: linear-gradient(135deg, #fff5f8, #fce4ec); border: 2px dashed #ff87bc; border-radius: 12px; padding: 25px; text-align: center; margin: 0 0 25px;\">"
                    + "<p style=\"color: #999; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; margin: 0 0 10px; font-weight: 600;\">Mã xác minh</p>"
                    + "<p style=\"color: #e91e63; font-size: 36px; font-weight: 800; letter-spacing: 8px; margin: 0; font-family: 'Courier New', monospace;\">" + otpCode + "</p>"
                    + "</div>"
                    + "<div style=\"background: #fff8e1; border-left: 4px solid #ffc107; padding: 12px 16px; border-radius: 0 8px 8px 0; margin: 0 0 25px;\">"
                    + "<p style=\"color: #795548; font-size: 13px; margin: 0;\">⏰ Mã này sẽ hết hạn sau <strong>5 phút</strong>. Nếu bạn không yêu cầu mã này, vui lòng bỏ qua email này.</p>"
                    + "</div>"
                    + "</div>"
                    + "<div style=\"background: #fafafa; padding: 20px 30px; text-align: center; border-top: 1px solid #eee;\">"
                    + "<p style=\"color: #999; font-size: 12px; margin: 0;\">© 2024 Luminous Cosmetics. All rights reserved.</p>"
                    + "</div>"
                    + "</div>";

            helper.setText(content, true);
            mailSender.send(message);
        } catch (MessagingException e) {
            System.err.println("Gửi email xác minh OTP thất bại tới " + toEmail + ": " + e.getMessage());
        }
    }

    // ==================== OTP QUÊN MẬT KHẨU ====================

    @Async
    public void sendResetPasswordOtp(String toEmail, String name, String otpCode) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Luminous Cosmetics - Mã đặt lại mật khẩu");

            String content = "<div style=\"font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1);\">"
                    + "<div style=\"background: linear-gradient(135deg, #42a5f5, #1565c0); padding: 40px 30px; text-align: center;\">"
                    + "<h1 style=\"color: white; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;\">Luminous Cosmetics</h1>"
                    + "<p style=\"color: rgba(255,255,255,0.9); margin: 8px 0 0; font-size: 14px;\">Đặt lại mật khẩu</p>"
                    + "</div>"
                    + "<div style=\"padding: 40px 30px;\">"
                    + "<h2 style=\"color: #333; margin: 0 0 15px; font-size: 22px;\">Xin chào " + name + ",</h2>"
                    + "<p style=\"color: #666; line-height: 1.6; margin: 0 0 25px; font-size: 15px;\">Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn. Vui lòng sử dụng mã OTP bên dưới:</p>"
                    + "<div style=\"background: linear-gradient(135deg, #e3f2fd, #bbdefb); border: 2px dashed #42a5f5; border-radius: 12px; padding: 25px; text-align: center; margin: 0 0 25px;\">"
                    + "<p style=\"color: #999; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; margin: 0 0 10px; font-weight: 600;\">Mã đặt lại mật khẩu</p>"
                    + "<p style=\"color: #1565c0; font-size: 36px; font-weight: 800; letter-spacing: 8px; margin: 0; font-family: 'Courier New', monospace;\">" + otpCode + "</p>"
                    + "</div>"
                    + "<div style=\"background: #fff8e1; border-left: 4px solid #ffc107; padding: 12px 16px; border-radius: 0 8px 8px 0; margin: 0 0 25px;\">"
                    + "<p style=\"color: #795548; font-size: 13px; margin: 0;\">⏰ Mã này sẽ hết hạn sau <strong>5 phút</strong>. Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.</p>"
                    + "</div>"
                    + "<div style=\"background: #ffebee; border-left: 4px solid #ef5350; padding: 12px 16px; border-radius: 0 8px 8px 0;\">"
                    + "<p style=\"color: #c62828; font-size: 13px; margin: 0;\">🔒 Nếu bạn không yêu cầu thay đổi mật khẩu, tài khoản của bạn vẫn an toàn. Không chia sẻ mã này cho bất kỳ ai.</p>"
                    + "</div>"
                    + "</div>"
                    + "<div style=\"background: #fafafa; padding: 20px 30px; text-align: center; border-top: 1px solid #eee;\">"
                    + "<p style=\"color: #999; font-size: 12px; margin: 0;\">© 2024 Luminous Cosmetics. All rights reserved.</p>"
                    + "</div>"
                    + "</div>";

            helper.setText(content, true);
            mailSender.send(message);
        } catch (MessagingException e) {
            System.err.println("Gửi email reset password OTP thất bại tới " + toEmail + ": " + e.getMessage());
        }
    }

    // ==================== EMAIL KÍCH HOẠT TÀI KHOẢN NHÂN VIÊN ====================

    @Async
    public void sendActivationEmail(String toEmail, String name, String token, String rawPassword) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Luminous Cosmetics - Kích hoạt tài khoản nhân viên");

            String activationLink = "http://localhost:8080/api/auth/activate?token=" + token;

            String content = "<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;\">"
                    + "<h2>Xin chào " + name + ",</h2>"
                    + "<p>Tài khoản nhân viên của bạn tại <strong>Luminous Cosmetics</strong> đã được tạo.</p>"
                    + "<p>Thông tin đăng nhập của bạn:</p>"
                    + "<div style=\"background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 15px 0;\">"
                    + "<p style=\"margin: 5px 0;\"><strong>Email:</strong> " + toEmail + "</p>"
                    + "<p style=\"margin: 5px 0;\"><strong>Mật khẩu:</strong> <code>" + rawPassword + "</code></p>"
                    + "</div>"
                    + "<p>Để có thể sử dụng hệ thống, bạn cần kích hoạt tài khoản bằng cách nhấn vào nút bên dưới:</p>"
                    + "<p style=\"text-align: center; margin: 30px 0;\">"
                    + "<a href=\"" + activationLink + "\" style=\"display: inline-block; padding: 12px 24px; background-color: #ff87bc; color: #fff; text-decoration: none; border-radius: 6px; font-weight: bold; box-shadow: 0 4px 6px rgba(255, 135, 188, 0.25);\">Kích hoạt Tài khoản</a>"
                    + "</p>"
                    + "<p style=\"color: #666; font-size: 13px;\">Nếu bạn không yêu cầu tạo tài khoản này, vui lòng bỏ qua email này.</p>"
                    + "<hr style=\"border: none; border-top: 1px solid #eee; margin: 20px 0;\" />"
                    + "<p style=\"color: #999; font-size: 12px; text-align: center;\">Luminous Executive Team</p>"
                    + "</div>";

            helper.setText(content, true);
            mailSender.send(message);

        } catch (MessagingException e) {
            System.err.println("Gửi email kích hoạt thất bại tới " + toEmail + ": " + e.getMessage());
        }
    }

    // ==================== EMAIL LIÊN HỆ TỪ KHÁCH HÀNG ====================

    @Async
    public void sendContactEmail(String name, String email, String phone, String customerMessage) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            // Gửi thẳng vào email hệ thống (Admin sẽ nhận)
            helper.setTo(fromEmail);
            helper.setSubject("Luminous - Tin nhắn liên hệ từ " + name);

            String content = "<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; line-height: 1.5;\">"
                    + "<div style=\"background-color: #8c0d4f; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;\">"
                    + "<h2 style=\"margin: 0;\">YÊU CẦU HỖ TRỢ MỚI</h2>"
                    + "</div>"
                    + "<div style=\"padding: 20px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 8px 8px;\">"
                    + "<p>Bạn vừa nhận được một tin nhắn liên hệ mới từ khách hàng qua trang web Luminous.</p>"
                    + "<table style=\"width: 100%; border-collapse: collapse; margin-top: 20px;\">"
                    + "<tr><td style=\"padding: 10px; border-bottom: 1px solid #eee; width: 30%; font-weight: bold;\">Họ và tên:</td><td style=\"padding: 10px; border-bottom: 1px solid #eee;\">" + name + "</td></tr>"
                    + "<tr><td style=\"padding: 10px; border-bottom: 1px solid #eee; font-weight: bold;\">Email:</td><td style=\"padding: 10px; border-bottom: 1px solid #eee;\">" + email + "</td></tr>"
                    + "<tr><td style=\"padding: 10px; border-bottom: 1px solid #eee; font-weight: bold;\">Số điện thoại:</td><td style=\"padding: 10px; border-bottom: 1px solid #eee;\">" + (phone != null && !phone.isEmpty() ? phone : "Không cung cấp") + "</td></tr>"
                    + "</table>"
                    + "<div style=\"margin-top: 20px;\">"
                    + "<p style=\"font-weight: bold; margin-bottom: 10px;\">Nội dung tin nhắn:</p>"
                    + "<div style=\"background-color: #f9f9f9; padding: 15px; border-left: 4px solid #8c0d4f; white-space: pre-wrap;\">" + customerMessage + "</div>"
                    + "</div>"
                    + "<p style=\"margin-top: 30px; font-size: 12px; color: #777; text-align: center;\">Email này được gửi tự động từ hệ thống Luminous Cosmetics.</p>"
                    + "</div>"
                    + "</div>";

            helper.setText(content, true);
            // Có thể dùng Reply-To để admin ấn Reply là reply cho khách
            helper.setReplyTo(email);
            
            mailSender.send(message);
        } catch (MessagingException e) {
            System.err.println("Gửi email liên hệ thất bại: " + e.getMessage());
        }
    }

    // ==================== EMAIL FORCE RESET PASSWORD (ADMIN CẤP LẠI) ====================

    @Async
    public void sendForceResetPasswordEmail(String toEmail, String name, String newPassword) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Luminous Cosmetics - Mật khẩu mới cho tài khoản của bạn");

            String content = "<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;\">"
                    + "<h2>Xin chào " + name + ",</h2>"
                    + "<p>Quản trị viên đã cấp lại mật khẩu cho tài khoản nhân viên của bạn tại <strong>Luminous Cosmetics</strong>.</p>"
                    + "<p>Thông tin đăng nhập mới của bạn:</p>"
                    + "<div style=\"background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 15px 0;\">"
                    + "<p style=\"margin: 5px 0;\"><strong>Email:</strong> " + toEmail + "</p>"
                    + "<p style=\"margin: 5px 0;\"><strong>Mật khẩu:</strong> <code>" + newPassword + "</code></p>"
                    + "</div>"
                    + "<p style=\"color: #e91e63;\">Vì lý do bảo mật, bạn sẽ được yêu cầu <strong>bắt buộc đổi mật khẩu này</strong> trong lần đăng nhập tiếp theo.</p>"
                    + "<p style=\"text-align: center; margin: 30px 0;\">"
                    + "<a href=\"http://localhost:5173/admin/login\" style=\"display: inline-block; padding: 12px 24px; background-color: #ff87bc; color: #fff; text-decoration: none; border-radius: 6px; font-weight: bold;\">Đăng nhập ngay</a>"
                    + "</p>"
                    + "<hr style=\"border: none; border-top: 1px solid #eee; margin: 20px 0;\" />"
                    + "<p style=\"color: #999; font-size: 12px; text-align: center;\">Luminous Executive Team</p>"
                    + "</div>";

            helper.setText(content, true);
            mailSender.send(message);

        } catch (MessagingException e) {
            System.err.println("Gửi email mật khẩu mới thất bại tới " + toEmail + ": " + e.getMessage());
        }
    }

    // ==================== EMAIL NHẮC GIỎ HÀNG BỎ DỞ ====================

    @Async
    public void sendAbandonedCartEmail(String toEmail, String name,
            java.util.List<com.luminous.api.model.CartItem> items, String cartUrl) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Luminous Cosmetics — Bạn còn quên gì trong giỏ hàng! 🛒");

            // Build danh sách sản phẩm trong giỏ
            StringBuilder itemsHtml = new StringBuilder();
            for (com.luminous.api.model.CartItem item : items) {
                String productName = item.getProductVariant() != null && item.getProductVariant().getProduct() != null
                        ? item.getProductVariant().getProduct().getName() : "Sản phẩm";
                String imageUrl = item.getProductVariant() != null && item.getProductVariant().getImageUrl() != null
                        ? item.getProductVariant().getImageUrl() : "";
                java.math.BigDecimal price = item.getProductVariant() != null
                        ? (item.getProductVariant().getSalePrice() != null
                            ? item.getProductVariant().getSalePrice()
                            : item.getProductVariant().getPrice())
                        : java.math.BigDecimal.ZERO;

                itemsHtml.append("<tr>")
                    .append("<td style=\"padding: 12px 0; border-bottom: 1px solid #f0e6eb;\">")
                    .append(imageUrl.isBlank() ? "" :
                        "<img src=\"" + imageUrl + "\" style=\"width:60px;height:60px;object-fit:cover;border-radius:8px;vertical-align:middle;margin-right:12px;\"/>")
                    .append("<span style=\"font-weight:600;color:#333;\">").append(productName).append("</span>")
                    .append("</td>")
                    .append("<td style=\"padding:12px 0;text-align:center;color:#666;\">x").append(item.getQuantity()).append("</td>")
                    .append("<td style=\"padding:12px 0;text-align:right;color:#e91e63;font-weight:700;\">")
                    .append(String.format("%,.0f₫", price.multiply(java.math.BigDecimal.valueOf(item.getQuantity()))))
                    .append("</td>")
                    .append("</tr>");
            }

            String content = "<div style=\"font-family:'Segoe UI',Arial,sans-serif;max-width:600px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);\">"
                + "<div style=\"background:linear-gradient(135deg,#ff87bc,#f06292);padding:40px 30px;text-align:center;\">"
                    + "<h1 style=\"color:#fff;margin:0;font-size:26px;font-weight:700;\">Luminous Cosmetics</h1>"
                    + "<p style=\"color:rgba(255,255,255,0.9);margin:8px 0 0;font-size:15px;\">🛒 Bạn đã bỏ quên những món đồ này!</p>"
                + "</div>"
                + "<div style=\"padding:36px 30px;\">"
                    + "<h2 style=\"color:#333;font-size:20px;margin:0 0 8px;\">Xin chào " + name + ",</h2>"
                    + "<p style=\"color:#666;line-height:1.7;margin:0 0 24px;\">Chúng tôi nhận thấy bạn đã thêm sản phẩm vào giỏ hàng nhưng chưa hoàn tất đơn. Đừng để những món đồ yêu thích vuột mất bạn nhé!</p>"
                    + "<table style=\"width:100%;border-collapse:collapse;\">"
                    + "<thead><tr>"
                        + "<th style=\"text-align:left;padding:8px 0;color:#999;font-size:13px;border-bottom:2px solid #ff87bc;\">Sản phẩm</th>"
                        + "<th style=\"text-align:center;padding:8px 0;color:#999;font-size:13px;border-bottom:2px solid #ff87bc;\">SL</th>"
                        + "<th style=\"text-align:right;padding:8px 0;color:#999;font-size:13px;border-bottom:2px solid #ff87bc;\">Thành tiền</th>"
                    + "</tr></thead>"
                    + "<tbody>" + itemsHtml + "</tbody>"
                    + "</table>"
                    + "<div style=\"text-align:center;margin:32px 0 24px;\">"
                        + "<a href=\"" + cartUrl + "\" style=\"display:inline-block;padding:15px 40px;background:linear-gradient(135deg,#ff87bc,#f06292);color:#fff;text-decoration:none;border-radius:50px;font-size:16px;font-weight:700;box-shadow:0 6px 20px rgba(255,135,188,0.4);\">"
                            + "Hoàn tất mua hàng →"
                        + "</a>"
                    + "</div>"
                    + "<p style=\"color:#999;font-size:12px;text-align:center;\">Ưu đãi và giỏ hàng có thể thay đổi bất cứ lúc nào. Hãy nhanh tay trước khi hết hàng!</p>"
                + "</div>"
                + "<div style=\"background:#fafafa;padding:20px 30px;text-align:center;border-top:1px solid #f0e6eb;\">"
                    + "<p style=\"color:#bbb;font-size:12px;margin:0;\">© 2024 Luminous Cosmetics. Nếu bạn không muốn nhận email này, vui lòng bỏ qua.</p>"
                + "</div>"
                + "</div>";

            helper.setText(content, true);
            mailSender.send(message);

        } catch (MessagingException e) {
            System.err.println("Gửi email giỏ hàng bỏ dở thất bại tới " + toEmail + ": " + e.getMessage());
        }
    }
}

