package com.yumrush.dto.order;

import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;

@Value
@Builder
public class OrderItemResponse {

    Long id;
    Long foodItemId;
    String foodName;
    int quantity;
    BigDecimal unitPrice;
    BigDecimal lineTotal;
}
