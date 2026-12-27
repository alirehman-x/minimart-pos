package com.ali.minimart.order;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.ali.minimart.customer.Customer;
import com.ali.minimart.customer.CustomerRepository;
import com.ali.minimart.product.Product;
import com.ali.minimart.product.ProductRepository;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final PaymentRepository paymentRepository;

    public OrderService(
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            ProductRepository productRepository,
            CustomerRepository customerRepository,
            PaymentRepository paymentRepository) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.productRepository = productRepository;
        this.customerRepository = customerRepository;
        this.paymentRepository = paymentRepository;
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> listOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(OrderResponse::from)
                .toList();
    }

    @Transactional
    public OrderResponse createOrder(Long cashierId, CreateOrderRequest request) {
        BigDecimal subtotal = BigDecimal.ZERO;
        List<OrderItem> itemsToSave = new ArrayList<>();

        for (CreateOrderRequest.OrderItemInput input : request.items()) {
            Product product = productRepository.findById(input.productId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                            "Product not found: " + input.productId()));

            if (!product.isActive()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Product is inactive: " + product.getName());
            }
            if (product.getStockQty() < input.qty()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Insufficient stock for " + product.getName());
            }

            product.setStockQty(product.getStockQty() - input.qty());
            productRepository.save(product);

            BigDecimal lineTotal = product.getSellPrice().multiply(BigDecimal.valueOf(input.qty()));
            subtotal = subtotal.add(lineTotal);

            OrderItem item = new OrderItem();
            item.setProductId(product.getId());
            item.setQty(input.qty());
            item.setUnitCost(product.getCostPrice());
            item.setUnitPrice(product.getSellPrice());
            item.setLineTotal(lineTotal);
            itemsToSave.add(item);
        }

        if (request.discountAmt().compareTo(subtotal) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Discount cannot exceed subtotal");
        }

        BigDecimal totalAmt = subtotal.subtract(request.discountAmt());
        if (request.amountPaid().compareTo(totalAmt) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Amount paid cannot exceed total");
        }

        PaymentStatus status;
        if (request.amountPaid().compareTo(totalAmt) == 0) {
            status = PaymentStatus.PAID;
        } else if (request.amountPaid().compareTo(BigDecimal.ZERO) > 0) {
            status = PaymentStatus.PARTIAL;
        } else {
            status = PaymentStatus.UNPAID;
        }

        BigDecimal unpaid = totalAmt.subtract(request.amountPaid());
        Customer customer = null;
        if (request.customerId() != null) {
            customer = customerRepository.findById(request.customerId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));
        } else if (unpaid.compareTo(BigDecimal.ZERO) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Customer is required for partial or unpaid (borrow) orders");
        }

        if (customer != null && unpaid.compareTo(BigDecimal.ZERO) > 0) {
            customer.setCurrentBalance(customer.getCurrentBalance().add(unpaid));
            customerRepository.save(customer);
        }

        Order order = new Order();
        order.setCashierId(cashierId);
        order.setCustomerId(customer != null ? customer.getId() : null);
        order.setSubtotal(subtotal);
        order.setDiscountAmt(request.discountAmt());
        order.setTotalAmt(totalAmt);
        order.setAmountPaid(request.amountPaid());
        order.setPaymentStatus(status);
        Order savedOrder = orderRepository.save(order);

        for (OrderItem item : itemsToSave) {
            item.setOrderId(savedOrder.getId());
            orderItemRepository.save(item);
        }

        if (request.amountPaid().compareTo(BigDecimal.ZERO) > 0) {
            Payment payment = new Payment();
            payment.setCustomerId(customer != null ? customer.getId() : null);
            payment.setOrderId(savedOrder.getId());
            payment.setReceivedBy(cashierId);
            payment.setAmount(request.amountPaid());
            payment.setMethod(request.method() != null ? request.method() : PaymentMethod.CASH);
            paymentRepository.save(payment);
        }

        return OrderResponse.from(savedOrder);
    }

    @Transactional
    public OrderResponse refundOrder(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));

        if (order.isRefunded()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Order is already refunded");
        }

        List<OrderItem> items = orderItemRepository.findByOrderId(orderId);
        for (OrderItem item : items) {
            Product product = productRepository.findById(item.getProductId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
            product.setStockQty(product.getStockQty() + item.getQty());
            productRepository.save(product);
        }

        BigDecimal unpaid = order.getTotalAmt().subtract(order.getAmountPaid());
        if (order.getCustomerId() != null && unpaid.compareTo(BigDecimal.ZERO) > 0) {
            Customer customer = customerRepository.findById(order.getCustomerId()).orElse(null);
            if (customer != null) {
                BigDecimal updated = customer.getCurrentBalance().subtract(unpaid).max(BigDecimal.ZERO);
                customer.setCurrentBalance(updated);
                customerRepository.save(customer);
            }
        }

        order.setRefunded(true);
        return OrderResponse.from(orderRepository.save(order));
    }
}
