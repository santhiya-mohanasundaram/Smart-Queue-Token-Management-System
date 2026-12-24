package com.smartqueue.dto;

import com.smartqueue.entity.enums.CounterStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class CounterDtos {
    private CounterDtos() {}

    public record CounterRequest(
            @NotBlank(message = "Counter name is required")
            @Size(max = 60)
            String counterName,
            @NotNull(message = "Department ID is required")
            Integer departmentId,
            CounterStatus status
    ) {}

    public record CounterResponse(
            Integer counterId,
            String counterName,
            Integer departmentId,
            String departmentName,
            CounterStatus status
    ) {}
}
