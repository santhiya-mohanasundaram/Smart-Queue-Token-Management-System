package com.smartqueue.service;

import org.springframework.stereotype.Component;

/**
 * Formats human-readable hospital queue token numbers (e.g., GC101 or GC-101).
 */
@Component
public class TokenNumberGenerator {

    private static final int STARTING_SEQUENCE = 100;

    public int nextSequence(int currentNumber) {
        return currentNumber < STARTING_SEQUENCE ? STARTING_SEQUENCE + 1 : currentNumber + 1;
    }

    public String formatTokenNumber(String prefix, String separator, int sequence) {
        String cleanPrefix = prefix == null ? "TK" : prefix.trim().toUpperCase();
        String sep = separator == null ? "" : separator;
        return cleanPrefix + sep + sequence;
    }
}
