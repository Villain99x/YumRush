package com.yumrush.exception;

/**
 * Thrown when an operation conflicts with current state (e.g. duplicate email).
 */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}
