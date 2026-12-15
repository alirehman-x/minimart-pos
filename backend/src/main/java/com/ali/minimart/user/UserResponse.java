package com.ali.minimart.user;

import java.time.LocalDateTime;

public record UserResponse(
        Long id,
        String name,
        String phone,
        String cnic,
        Role role,
        boolean active,
        LocalDateTime createdAt) {

    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getPhone(),
                user.getCnic(),
                user.getRole(),
                user.isActive(),
                user.getCreatedAt());
    }
}
