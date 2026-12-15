package com.ali.minimart.security;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/test")
public class RoleTestController {

    @GetMapping("/any")
    public String anyRole(@AuthenticationPrincipal AuthenticatedUser user) {
        return "Hello user " + user.id() + " with role " + user.role();
    }

    @GetMapping("/manager")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public String managerOrAdmin(@AuthenticationPrincipal AuthenticatedUser user) {
        return "Manager area, user " + user.id() + " with role " + user.role();
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public String adminOnly(@AuthenticationPrincipal AuthenticatedUser user) {
        return "Admin area, user " + user.id() + " with role " + user.role();
    }
}
