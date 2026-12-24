package com.smartqueue;

import com.smartqueue.service.TokenNumberGenerator;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class TokenGenerationConcurrencyTest {

    private final TokenNumberGenerator generator = new TokenNumberGenerator();

    @Test
    void nextSequenceStartsAboveHundred() {
        assertThat(generator.nextSequence(0)).isEqualTo(101);
        assertThat(generator.nextSequence(101)).isEqualTo(102);
    }

    @Test
    void formatTokenNumberAppliesPrefixAndSeparator() {
        assertThat(generator.formatTokenNumber("gc", "", 101)).isEqualTo("GC101");
        assertThat(generator.formatTokenNumber("ca", "-", 105)).isEqualTo("CA-105");
    }
}
