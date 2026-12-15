package com.ali.minimart.auth;

import com.ali.minimart.user.Role;

public record LoginResponse(
        String token,
        Role role,
        String name) {
}