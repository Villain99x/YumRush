package com.yumrush.exception;

/**
 * Thrown when the client sends an invalid or inconsistent request.
 */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}
