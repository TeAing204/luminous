package com.luminous.api.payload.request;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ShippingUpdateDTO {
    private String trackingCode;
    private String shippingUnit;
    private LocalDate expectedDeliveryDate;
}
