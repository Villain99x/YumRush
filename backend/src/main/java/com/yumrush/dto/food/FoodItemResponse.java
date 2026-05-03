package com.yumrush.dto.food;

import com.yumrush.model.enums.FoodItemStatus;
import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;

@Value
@Builder
public class FoodItemResponse {

    Long id;
    String name;
    String description;
    BigDecimal price;
    FoodItemStatus status;
    Long categoryId;
    String categoryName;
}
