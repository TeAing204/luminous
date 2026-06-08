package com.luminous.api.controller;

import com.luminous.api.service.interfaces.PaymentWebhookService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/public/payments")
public class PaymentWebhookController {

    @Autowired
    private PaymentWebhookService paymentWebhookService;

    @GetMapping("/vnpay/ipn")
    public ResponseEntity<String> vnpayIpn(@RequestParam Map<String, String> params) {
        String response = paymentWebhookService.processVnPayIpn(params);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/zalopay/callback")
    public ResponseEntity<String> zalopayCallback(@RequestBody String callbackData) {
        String response = paymentWebhookService.processZaloPayCallback(callbackData);
        return ResponseEntity.ok(response);
    }
}
