package com.smartqueue.dto;

import com.smartqueue.entity.enums.DoctorStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class DoctorDtos {
    private DoctorDtos() {}

    public record DoctorRequest(
            @NotBlank(message = "Doctor name is required")
            @Size(max = 120)
            String doctorName,
            @NotNull(message = "Department ID is required")
            Integer departmentId,
            @NotBlank(message = "Specialization is required")
            @Size(max = 120)
            String specialization,
            @Size(max = 20)
            String phone,
            DoctorStatus status
    ) {}

    public record DoctorResponse(
            Integer doctorId,
            String doctorName,
            Integer departmentId,
            String departmentName,
            String specialization,
            String phone,
            DoctorStatus status
    ) {}
}
