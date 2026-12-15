package com.ali.minimart.order;

import java.math.BigDecimal;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public record CreateOrderRequest(
        Long customerId,

        @NotEmpty(message = "Cart must have at least one item")
        @Valid
        List<OrderItemInput> items,

        @NotNull(message = "Discount is required")
        @DecimalMin(value = "0.00", message = "Discount must be >= 0")
        BigDecimal discountAmt,

        @NotNull(message = "Amount paid is required")
        @DecimalMin(value = "0.00", message = "Amount paid must be >= 0")
        BigDecimal amountPaid,

        PaymentMethod method) {

    public record OrderItemInput(
            @NotNull(message = "Product ID is required")
            Long productId,

            @Min(value = 1, message = "Quantity must be at least 1")
            int qty) {
    }
}
