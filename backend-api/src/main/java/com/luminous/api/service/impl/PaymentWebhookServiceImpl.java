package com.luminous.api.service.impl;

import com.luminous.api.service.interfaces.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.luminous.api.enums.PaymentStatus;
import com.luminous.api.enums.PaymentTransactionStatus;
import com.luminous.api.model.Order;
import com.luminous.api.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.Optional;

@Service
public class PaymentWebhookServiceImpl implements PaymentWebhookService {

    @Autowired
    private OrderRepository orderRepository;

    @Override
    @Transactional
    public String processVnPayIpn(Map<String, String> params) {
        try {
            // Note: In a real system, MUST verify vnp_SecureHash here using the secret key!
            
            String orderIdStr = params.get("vnp_TxnRef");
            String responseCode = params.get("vnp_ResponseCode");
            String transactionNo = params.get("vnp_TransactionNo");

            if (orderIdStr != null && !orderIdStr.isEmpty()) {
                Long orderId = Long.parseLong(orderIdStr);
                Optional<Order> orderOpt = orderRepository.findById(orderId);
                
                if (orderOpt.isPresent()) {
                    Order order = orderOpt.get();
                    
                    if (order.getPaymentStatus() == PaymentStatus.PAID) {
                        return "{\"RspCode\":\"02\",\"Message\":\"Order already confirmed\"}";
                    }

                    if ("00".equals(responseCode)) {
                        order.setPaymentStatus(PaymentStatus.PAID);
                        if (order.getPayment() != null) {
                            order.getPayment().setStatus(PaymentTransactionStatus.SUCCESS);
                            order.getPayment().setTransactionId(transactionNo);
                        }
                    } else {
                        order.setPaymentStatus(PaymentStatus.UNPAID);
                        if (order.getPayment() != null) {
                            order.getPayment().setStatus(PaymentTransactionStatus.FAILED);
                            order.getPayment().setTransactionId(transactionNo);
                        }
                    }
                    orderRepository.save(order);
                    return "{\"RspCode\":\"00\",\"Message\":\"Confirm Success\"}";
                } else {
                    return "{\"RspCode\":\"01\",\"Message\":\"Order not found\"}";
                }
            } else {
                return "{\"RspCode\":\"99\",\"Message\":\"Invalid TxnRef\"}";
            }
        } catch (Exception e) {
            e.printStackTrace();
            return "{\"RspCode\":\"99\",\"Message\":\"Unknown error\"}";
        }
    }

    @Override
    @Transactional
    public String processZaloPayCallback(String callbackData) {
        try {
            // Note: In a real system, MUST verify HMAC signature!
            ObjectMapper mapper = new ObjectMapper();
            Map<?, ?> dataMap = mapper.readValue(callbackData, Map.class);
            
            // Typical ZaloPay callback has {"data": "...", "mac": "..."}
            // For simplicity, assuming the JSON is already parsed payload
            // String appTransId = (String) parsedData.get("app_trans_id");
            return "{\"return_code\": 1, \"return_message\": \"success\"}";
        } catch (Exception e) {
            e.printStackTrace();
            return "{\"return_code\": 0, \"return_message\": \"fail\"}";
        }
    }
}
