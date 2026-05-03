package com.yumrush.dto.cart;

import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;

@Value
@Builder
public class CartItemResponse {

    Long id;
    Long foodItemId;
    String foodName;
    int quantity;
    BigDecimal unitPrice;
    BigDecimal lineTotal;
}
