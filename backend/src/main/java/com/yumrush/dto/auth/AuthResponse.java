package com.yumrush.dto.auth;

import com.yumrush.model.enums.Role;
import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class AuthResponse {

    String accessToken;
    String tokenType;
    long expiresInMs;
    Long userId;
    String email;
    Role role;
}
