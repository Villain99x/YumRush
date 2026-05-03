package com.yumrush.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
/**
 * Binds {@code yumrush.jwt.*} from application configuration.
 */
@ConfigurationProperties(prefix = "yumrush.jwt")
@Getter
@Setter
public class JwtProperties {

    /** HMAC secret (UTF-8); must be strong in production. */
    private String secret = "";

    /** Access token lifetime in milliseconds. */
    private long expirationMs = 86400000L;
}
