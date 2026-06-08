package com.luminous.api.service.interfaces;

import java.util.Map;

public interface PaymentWebhookService {
    String processVnPayIpn(Map<String, String> params);
    String processZaloPayCallback(String callbackData);
}
