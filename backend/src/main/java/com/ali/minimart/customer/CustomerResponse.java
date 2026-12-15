package com.ali.minimart.customer;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CustomerResponse(
        Long id,
        String name,
        String phone,
        BigDecimal currentBalance,
        LocalDateTime createdAt) {

    public static CustomerResponse from(Customer c) {
        return new CustomerResponse(c.getId(), c.getName(), c.getPhone(), c.getCurrentBalance(), c.getCreatedAt());
    }
}
