package com.yumrush.dto.payment;

import com.yumrush.model.enums.PaymentStatus;
import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;
import java.time.Instant;

@Value
@Builder
public class PaymentResponse {

    Long id;
    Long orderId;
    BigDecimal amount;
    PaymentStatus status;
    Instant createdAt;
    Instant updatedAt;
}
