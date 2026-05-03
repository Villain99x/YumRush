package com.yumrush.dto.category;

import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class CategoryResponse {

    Long id;
    String name;
    String description;
    long foodItemCount;
}
