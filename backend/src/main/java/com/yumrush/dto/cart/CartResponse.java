package com.yumrush.dto.cart;

import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;
import java.util.List;

@Value
@Builder
public class CartResponse {

    Long id;
    List<CartItemResponse> items;
    BigDecimal subtotal;
}
