package com.ali.minimart.product;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

public record UpdatePriceRequest(
        @NotNull(message = "Cost price is required")
        @DecimalMin(value = "0.00", message = "Cost price must be >= 0")
        BigDecimal costPrice,

        @NotNull(message = "Sell price is required")
        @DecimalMin(value = "0.00", message = "Sell price must be >= 0")
        BigDecimal sellPrice) {
}
