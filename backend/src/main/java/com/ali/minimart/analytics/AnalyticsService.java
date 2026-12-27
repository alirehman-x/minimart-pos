package com.ali.minimart.analytics;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ali.minimart.customer.Customer;
import com.ali.minimart.customer.CustomerRepository;
import com.ali.minimart.order.Order;
import com.ali.minimart.order.OrderItem;
import com.ali.minimart.order.OrderItemRepository;
import com.ali.minimart.order.OrderRepository;
import com.ali.minimart.product.ProductRepository;

@Service
public class AnalyticsService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;

    public AnalyticsService(
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            CustomerRepository customerRepository,
            ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.customerRepository = customerRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public AnalyticsResponse getSummary() {
        List<Order> activeOrders = orderRepository.findAll().stream()
                .filter(o -> !o.isRefunded())
                .toList();

        BigDecimal totalRevenue = activeOrders.stream()
                .map(Order::getTotalAmt)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalCost = BigDecimal.ZERO;
        for (Order o : activeOrders) {
            for (OrderItem item : orderItemRepository.findByOrderId(o.getId())) {
                totalCost = totalCost.add(item.getUnitCost().multiply(BigDecimal.valueOf(item.getQty())));
            }
        }

        BigDecimal totalProfit = totalRevenue.subtract(totalCost);

        BigDecimal totalUnpaidCredit = customerRepository.findAll().stream()
                .map(Customer::getCurrentBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long lowStockCount = productRepository.findByActiveTrueOrderByNameAsc().stream()
                .filter(p -> p.getStockQty() <= p.getReorderLevel())
                .count();

        return new AnalyticsResponse(
                activeOrders.size(),
                totalRevenue,
                totalCost,
                totalProfit,
                totalUnpaidCredit,
                lowStockCount);
    }
}
