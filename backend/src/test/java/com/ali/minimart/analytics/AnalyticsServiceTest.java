package com.ali.minimart.analytics;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.ali.minimart.customer.Customer;
import com.ali.minimart.customer.CustomerRepository;
import com.ali.minimart.order.Order;
import com.ali.minimart.order.OrderItem;
import com.ali.minimart.order.OrderItemRepository;
import com.ali.minimart.order.OrderRepository;
import com.ali.minimart.product.Product;
import com.ali.minimart.product.ProductRepository;

@ExtendWith(MockitoExtension.class)
class AnalyticsServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private OrderItemRepository orderItemRepository;

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private AnalyticsService analyticsService;

    @Test
    void getSummary_excludesRefundedOrdersAndComputesProfit() {
        Order activeOrder = new Order();
        activeOrder.setTotalAmt(new BigDecimal("500.00"));
        activeOrder.setRefunded(false);

        Order refundedOrder = new Order();
        refundedOrder.setTotalAmt(new BigDecimal("200.00"));
        refundedOrder.setRefunded(true);

        OrderItem item = new OrderItem();
        item.setQty(2);
        item.setUnitCost(new BigDecimal("150.00"));

        Customer customer = new Customer();
        customer.setCurrentBalance(new BigDecimal("120.00"));

        Product lowStockProduct = new Product();
        lowStockProduct.setStockQty(3);
        lowStockProduct.setReorderLevel(5);

        when(orderRepository.findAll()).thenReturn(List.of(activeOrder, refundedOrder));
        when(orderItemRepository.findByOrderId(null)).thenReturn(List.of(item));
        when(customerRepository.findAll()).thenReturn(List.of(customer));
        when(productRepository.findByActiveTrueOrderByNameAsc()).thenReturn(List.of(lowStockProduct));

        AnalyticsResponse summary = analyticsService.getSummary();

        assertEquals(1, summary.totalOrders());
        assertEquals(new BigDecimal("500.00"), summary.totalRevenue());
        assertEquals(new BigDecimal("300.00"), summary.totalCost());
        assertEquals(new BigDecimal("200.00"), summary.totalProfit());
        assertEquals(new BigDecimal("120.00"), summary.totalUnpaidCredit());
        assertEquals(1, summary.lowStockCount());
    }
}
