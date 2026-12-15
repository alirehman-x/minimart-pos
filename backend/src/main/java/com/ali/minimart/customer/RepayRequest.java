package com.ali.minimart.customer;

import java.math.BigDecimal;

import com.ali.minimart.order.PaymentMethod;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

public record RepayRequest(
        @NotNull(message = "Amount is required")
        @DecimalMin(value = "0.01", message = "Amount must be > 0")
        BigDecimal amount,

        @NotNull(message = "Payment method is required")
        PaymentMethod method) {
}
