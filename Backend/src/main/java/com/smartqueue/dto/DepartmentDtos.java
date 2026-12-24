package com.smartqueue.dto;

import com.smartqueue.entity.enums.DepartmentStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public final class DepartmentDtos {
    private DepartmentDtos() {}

    public record DepartmentRequest(
            @NotBlank(message = "Department name is required")
            @Size(max = 100, message = "Department name must not exceed 100 characters")
            String departmentName,
            @Size(max = 255, message = "Description must not exceed 255 characters")
            String description,
            DepartmentStatus status,
            @Size(max = 10, message = "Token prefix must not exceed 10 characters")
            String tokenPrefix
    ) {}

    public record DepartmentResponse(
            Integer departmentId,
            String departmentName,
            String description,
            DepartmentStatus status,
            String tokenPrefix,
            LocalDateTime createdAt
    ) {}
}
