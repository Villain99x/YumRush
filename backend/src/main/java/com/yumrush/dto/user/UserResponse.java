package com.yumrush.dto.user;

import com.yumrush.model.enums.Role;
import lombok.Builder;
import lombok.Value;

import java.time.Instant;

@Value
@Builder
public class UserResponse {

    Long id;
    String email;
    String fullName;
    Role role;
    Instant createdAt;
}
