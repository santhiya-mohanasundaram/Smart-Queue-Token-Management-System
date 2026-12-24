package com.smartqueue.validation;

/**
 * Shared validation constants aligned with smart_queue_db column constraints.
 */
public final class ValidationConstants {

    private ValidationConstants() {
    }

    public static final int MIN_PASSWORD_LENGTH = 6;
    public static final int MAX_NAME_LENGTH = 120;
    public static final int MIN_MOBILE_LENGTH = 7;
    public static final int MAX_MOBILE_LENGTH = 15;
    public static final String MOBILE_PATTERN = "^[0-9+\\-\\s]{7,15}$";
}
