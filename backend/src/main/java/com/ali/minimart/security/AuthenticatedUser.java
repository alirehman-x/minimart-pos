package com.ali.minimart.security;

import com.ali.minimart.user.Role;

public record AuthenticatedUser(Long id, Role role) {
}