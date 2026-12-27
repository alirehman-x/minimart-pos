package com.ali.minimart.order;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import com.ali.minimart.customer.Customer;
import com.ali.minimart.customer.CustomerRepository;
import com.ali.minimart.product.Product;
import com.ali.minimart.product.ProductRepository;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private OrderItemRepository orderItemRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private PaymentRepository paymentRepository;

    @InjectMocks
    private OrderService orderService;

    @Test
    void createOrder_paidWalkIn_deductsStockAndCreatesPayment() {
        Product product = new Product();
        product.setSku("SKU-1");
        product.setName("Milk");
        product.setCostPrice(new BigDecimal("100.00"));
        product.setSellPrice(new BigDecimal("120.00"));
        product.setStockQty(10);
        product.setActive(true);

        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        CreateOrderRequest req = new CreateOrderRequest(
                null,
                List.of(new CreateOrderRequest.OrderItemInput(1L, 2)),
                BigDecimal.ZERO,
                new BigDecimal("240.00"),
                PaymentMethod.CASH);

        OrderResponse res = orderService.createOrder(1L, req);

        assertEquals(8, product.getStockQty());
        assertEquals(new BigDecimal("240.00"), res.totalAmt());
        assertEquals(PaymentStatus.PAID, res.paymentStatus());
        verify(paymentRepository).save(any(Payment.class));
    }

    @Test
    void createOrder_partialWithoutCustomer_throwsBadRequest() {
        Product product = new Product();
        product.setName("Sugar");
        product.setCostPrice(new BigDecimal("100.00"));
        product.setSellPrice(new BigDecimal("150.00"));
        product.setStockQty(5);
        product.setActive(true);

        when(productRepository.findById(1L)).thenReturn(Optional.of(product));

        CreateOrderRequest req = new CreateOrderRequest(
                null,
                List.of(new CreateOrderRequest.OrderItemInput(1L, 1)),
                BigDecimal.ZERO,
                new BigDecimal("50.00"),
                PaymentMethod.CASH);

        assertThrows(ResponseStatusException.class, () -> orderService.createOrder(1L, req));
    }

    @Test
    void createOrder_insufficientStock_throwsBadRequest() {
        Product product = new Product();
        product.setName("Tea");
        product.setStockQty(1);
        product.setActive(true);

        when(productRepository.findById(1L)).thenReturn(Optional.of(product));

        CreateOrderRequest req = new CreateOrderRequest(
                null,
                List.of(new CreateOrderRequest.OrderItemInput(1L, 3)),
                BigDecimal.ZERO,
                BigDecimal.ZERO,
                PaymentMethod.CASH);

        assertThrows(ResponseStatusException.class, () -> orderService.createOrder(1L, req));
    }

    @Test
    void refundOrder_restocksItemsAndReducesCustomerBalance() {
        Order order = new Order();
        order.setCustomerId(5L);
        order.setTotalAmt(new BigDecimal("300.00"));
        order.setAmountPaid(new BigDecimal("100.00"));
        order.setPaymentStatus(PaymentStatus.PARTIAL);

        OrderItem item = new OrderItem();
        item.setProductId(1L);
        item.setQty(2);

        Product product = new Product();
        product.setStockQty(4);

        Customer customer = new Customer();
        customer.setCurrentBalance(new BigDecimal("250.00"));

        when(orderRepository.findById(10L)).thenReturn(Optional.of(order));
        when(orderItemRepository.findByOrderId(10L)).thenReturn(List.of(item));
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(customerRepository.findById(5L)).thenReturn(Optional.of(customer));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        OrderResponse res = orderService.refundOrder(10L);

        assertTrue(res.refunded());
        assertEquals(6, product.getStockQty());
        assertEquals(new BigDecimal("50.00"), customer.getCurrentBalance());
    }
}
