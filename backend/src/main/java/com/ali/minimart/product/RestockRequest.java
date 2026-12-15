package com.ali.minimart.product;

import jakarta.validation.constraints.Min;

public record RestockRequest(
        @Min(value = 1, message = "Quantity to add must be at least 1")
        int quantity) {
}
