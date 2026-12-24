package com.smartqueue.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public final class PatientDtos {
    private PatientDtos() {}

    public record PatientRequest(
            @NotBlank(message = "Patient name is required")
            @Size(max = 120)
            String patientName,
            @NotBlank(message = "Mobile number is required")
            @Pattern(regexp = "^[0-9]{10,15}$", message = "Mobile number must contain 10 to 15 digits")
            String mobileNumber
    ) {}

    public record PatientResponse(
            Integer patientId,
            String patientName,
            String mobileNumber,
            LocalDateTime createdAt
    ) {}
}
