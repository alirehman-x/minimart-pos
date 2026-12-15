package com.ali.minimart.user;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateUserRequest(
        @NotBlank(message = "Name is required")
        @Size(max = 100, message = "Name must be at most 100 characters")
        String name,

        @NotBlank(message = "Phone is required")
        @Pattern(regexp = "^[0-9]{12}$", message = "Phone must be exactly 12 digits")
        String phone,

        @NotBlank(message = "CNIC is required")
        @Pattern(regexp = "^[0-9]{13}$", message = "CNIC must be exactly 13 digits")
        String cnic,

        @NotBlank(message = "Password is required")
        @Size(min = 8, message = "Password must be at least 8 characters")
        String password,

        @NotNull(message = "Role is required")
        Role role) {
}
