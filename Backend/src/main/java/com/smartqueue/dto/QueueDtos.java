package com.smartqueue.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

public final class QueueDtos {
    private QueueDtos() {}

    public record CallNextRequest(
            @NotNull(message = "Department ID is required")
            Integer departmentId,
            @NotNull(message = "Counter ID is required")
            Integer counterId,
            Integer doctorId
    ) {}

    public record DepartmentQueueResponse(
            Integer departmentId,
            String departmentName,
            LocalDate date,
            long waitingCount,
            long servingCount,
            long completedCount,
            long skippedCount,
            List<TokenDtos.TokenResponse> servingTokens,
            List<TokenDtos.TokenResponse> waitingTokens,
            List<TokenDtos.TokenResponse> completedTokens,
            List<TokenDtos.TokenResponse> skippedTokens
    ) {}
}
