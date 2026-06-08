package com.luminous.api.controller;

import com.luminous.api.payload.request.ContactRequest;
import com.luminous.api.payload.response.APIResponse;
import com.luminous.api.service.interfaces.EmailService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public/contact")
public class ContactController {

    @Autowired
    private EmailService emailService;

    @PostMapping
    public ResponseEntity<?> submitContactForm(@Valid @RequestBody ContactRequest contactRequest) {
        
        // Gọi service gửi email
        emailService.sendContactEmail(
                contactRequest.getName(),
                contactRequest.getEmail(),
                contactRequest.getPhone(),
                contactRequest.getMessage()
        );

        return ResponseEntity.ok(new APIResponse("Đã gửi tin nhắn liên hệ thành công. Chúng tôi sẽ phản hồi sớm nhất có thể.", true));
    }
}
