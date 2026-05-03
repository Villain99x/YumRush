package com.yumrush.dto.order;

import com.yumrush.model.enums.OrderStatus;
import com.yumrush.model.enums.PaymentStatus;
import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Value
@Builder
public class OrderResponse {

    Long id;
    Long userId;
    String userEmail;
    OrderStatus status;
    BigDecimal totalAmount;
    Instant createdAt;
    List<OrderItemResponse> items;
    Long paymentId;
    PaymentStatus paymentStatus;
}
