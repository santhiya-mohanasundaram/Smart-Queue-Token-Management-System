package com.smartqueue.dto;

import com.smartqueue.entity.enums.AppointmentType;
import com.smartqueue.entity.enums.TokenStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public final class TokenDtos {
    private TokenDtos() {}

    /**
     * Supports either an existing patientId OR inline customer registration (patientName + mobileNumber).
     */
    public record CreateTokenRequest(
            Integer patientId,
            @Size(max = 120)
            String patientName,
            @Pattern(regexp = "^$|^[0-9]{10,15}$", message = "Mobile number must contain 10 to 15 digits")
            String mobileNumber,
            @NotNull(message = "Department ID is required")
            Integer departmentId,
            Integer doctorId,
            AppointmentType appointmentType
    ) {}

    public record QueueHistoryEntry(
            Long historyId,
            TokenStatus previousStatus,
            TokenStatus newStatus,
            Integer staffId,
            String staffName,
            LocalDateTime actionTime
    ) {}

    public record TokenResponse(
            Integer tokenId,
            String tokenNumber,
            Integer patientId,
            String patientName,
            String mobileNumber,
            Integer departmentId,
            String departmentName,
            Integer doctorId,
            String doctorName,
            Integer counterId,
            String counterName,
            AppointmentType appointmentType,
            Integer queuePosition,
            Integer estimatedWaitingTime,
            TokenStatus tokenStatus,
            LocalDate tokenDate,
            LocalDateTime createdAt,
            LocalDateTime calledAt,
            LocalDateTime completedAt
    ) {}

    public record TokenStatusResponse(
            Integer tokenId,
            String tokenNumber,
            String patientName,
            Integer departmentId,
            String departmentName,
            String doctorName,
            String counterName,
            TokenStatus tokenStatus,
            AppointmentType appointmentType,
            Integer queuePosition,
            long patientsAhead,
            Integer estimatedWaitingTime,
            String currentlyServingToken,
            LocalDate tokenDate,
            LocalDateTime createdAt,
            LocalDateTime calledAt,
            LocalDateTime completedAt,
            List<QueueHistoryEntry> history
    ) {}
}
