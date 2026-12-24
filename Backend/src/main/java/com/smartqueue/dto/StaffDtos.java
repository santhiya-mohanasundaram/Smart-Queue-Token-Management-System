package com.smartqueue.dto;

import com.smartqueue.entity.enums.StaffStatus;
import com.smartqueue.entity.enums.UserStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class StaffDtos {
    private StaffDtos() {}

    public record CreateStaffRequest(
            @NotBlank(message = "Staff name is required")
            @Size(max = 120)
            String staffName,
            @NotBlank(message = "Email is required")
            @Email(message = "Invalid email format")
            @Size(max = 150)
            String email,
            @NotBlank(message = "Password is required")
            @Size(min = 6, message = "Password must be at least 6 characters")
            String password,
            @NotNull(message = "Department ID is required")
            Integer departmentId,
            Integer counterId,
            @Size(max = 20)
            String phone,
            StaffStatus status
    ) {}

    public record UpdateStaffRequest(
            @NotBlank(message = "Staff name is required")
            @Size(max = 120)
            String staffName,
            @NotNull(message = "Department ID is required")
            Integer departmentId,
            Integer counterId,
            @Size(max = 20)
            String phone,
            StaffStatus status,
            UserStatus userStatus
    ) {}

    public record StaffResponse(
            Integer staffId,
            Integer userId,
            String staffName,
            String email,
            Integer departmentId,
            String departmentName,
            Integer counterId,
            String counterName,
            String phone,
            StaffStatus status,
            UserStatus userStatus
    ) {}
}
