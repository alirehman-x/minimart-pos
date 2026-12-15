package com.ali.minimart.product;

import java.math.BigDecimal;

public record ProductResponse(
        Long id,
        String sku,
        String barcode,
        String name,
        BigDecimal costPrice,
        BigDecimal sellPrice,
        int stockQty,
        int reorderLevel,
        boolean lowStock,
        boolean active) {

    public static ProductResponse from(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getSku(),
                product.getBarcode(),
                product.getName(),
                product.getCostPrice(),
                product.getSellPrice(),
                product.getStockQty(),
                product.getReorderLevel(),
                product.getStockQty() <= product.getReorderLevel(),
                product.isActive());
    }
}
