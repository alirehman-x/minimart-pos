package com.ali.minimart.analytics;

import java.math.BigDecimal;

public record AnalyticsResponse(
        long totalOrders,
        BigDecimal totalRevenue,
        BigDecimal totalCost,
        BigDecimal totalProfit,
        BigDecimal totalUnpaidCredit,
        long lowStockCount) {
}
