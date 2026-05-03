package com.yumrush;

import com.yumrush.config.JwtProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

/**
 * Entry point for the YumRush online food ordering REST API.
 */
@SpringBootApplication
@EnableConfigurationProperties(JwtProperties.class)
public class YumRushApplication {

    public static void main(String[] args) {
        SpringApplication.run(YumRushApplication.class, args);
    }
}
