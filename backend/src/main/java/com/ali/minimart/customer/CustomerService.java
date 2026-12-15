package com.ali.minimart.customer;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.ali.minimart.order.Payment;
import com.ali.minimart.order.PaymentRepository;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final PaymentRepository paymentRepository;

    public CustomerService(CustomerRepository customerRepository, PaymentRepository paymentRepository) {
        this.customerRepository = customerRepository;
        this.paymentRepository = paymentRepository;
    }

    @Transactional(readOnly = true)
    public List<CustomerResponse> listCustomers() {
        return customerRepository.findAll().stream()
                .map(CustomerResponse::from)
                .toList();
    }

    @Transactional
    public CustomerResponse createCustomer(CreateCustomerRequest request) {
        if (customerRepository.findByPhone(request.phone()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Customer phone already exists");
        }
        Customer c = new Customer();
        c.setName(request.name().trim());
        c.setPhone(request.phone());
        return CustomerResponse.from(customerRepository.save(c));
    }

    @Transactional
    public CustomerResponse repay(Long customerId, Long receivedByUserId, RepayRequest request) {
        Customer c = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));

        if (request.amount().compareTo(c.getCurrentBalance()) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Repayment exceeds current balance");
        }

        BigDecimal newBalance = c.getCurrentBalance().subtract(request.amount());
        c.setCurrentBalance(newBalance);
        customerRepository.save(c);

        Payment payment = new Payment();
        payment.setCustomerId(c.getId());
        payment.setReceivedBy(receivedByUserId);
        payment.setAmount(request.amount());
        payment.setMethod(request.method());
        paymentRepository.save(payment);

        return CustomerResponse.from(c);
    }
}
