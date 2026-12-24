package com.smartqueue.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public final class AuthDtos {
    private AuthDtos() {}

    public record LoginRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Invalid email format")
            String email,
            @NotBlank(message = "Password is required")
            String password
    ) {}

    public record UserProfileResponse(
            Integer userId,
            String name,
            String email,
            String role,
            String status,
            Integer staffId,
            Integer departmentId,
            String departmentName,
            Integer counterId,
            String counterName
    ) {}

    public record LoginResponse(
            String token,
            String tokenType,
            UserProfileResponse user
    ) {}
}
