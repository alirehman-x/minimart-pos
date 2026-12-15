package com.ali.minimart.product;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateProductRequest(
        @NotBlank(message = "SKU is required")
        @Size(max = 50, message = "SKU must be at most 50 characters")
        String sku,

        @Size(max = 64, message = "Barcode must be at most 64 characters")
        String barcode,

        @NotBlank(message = "Name is required")
        @Size(max = 150, message = "Name must be at most 150 characters")
        String name,

        @NotNull(message = "Cost price is required")
        @DecimalMin(value = "0.00", message = "Cost price must be >= 0")
        BigDecimal costPrice,

        @NotNull(message = "Sell price is required")
        @DecimalMin(value = "0.00", message = "Sell price must be >= 0")
        BigDecimal sellPrice,

        @Min(value = 0, message = "Stock quantity must be >= 0")
        int stockQty,

        @Min(value = 0, message = "Reorder level must be >= 0")
        int reorderLevel) {
}
