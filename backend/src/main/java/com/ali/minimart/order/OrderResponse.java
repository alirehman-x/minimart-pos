package com.ali.minimart.order;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record OrderResponse(
        Long id,
        Long cashierId,
        Long customerId,
        BigDecimal subtotal,
        BigDecimal discountAmt,
        BigDecimal totalAmt,
        BigDecimal amountPaid,
        PaymentStatus paymentStatus,
        boolean refunded,
        LocalDateTime createdAt) {

    public static OrderResponse from(Order o) {
        return new OrderResponse(
                o.getId(),
                o.getCashierId(),
                o.getCustomerId(),
                o.getSubtotal(),
                o.getDiscountAmt(),
                o.getTotalAmt(),
                o.getAmountPaid(),
                o.getPaymentStatus(),
                o.isRefunded(),
                o.getCreatedAt());
    }
}
