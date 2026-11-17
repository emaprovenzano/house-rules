package com.example.app.shared;

/** Thrown by a service when the requested resource does not exist; answered with 404. */
public class NotFoundException extends RuntimeException {

    public NotFoundException(String message) {
        super(message);
    }
}
