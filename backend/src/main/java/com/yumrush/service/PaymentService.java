package com.yumrush.service;

import com.yumrush.dto.payment.CreatePaymentRequest;
import com.yumrush.dto.payment.PaymentResponse;
import com.yumrush.exception.BadRequestException;
import com.yumrush.exception.ResourceNotFoundException;
import com.yumrush.model.Order;
import com.yumrush.model.Payment;
import com.yumrush.model.enums.PaymentStatus;
import com.yumrush.model.enums.Role;
import com.yumrush.repository.OrderRepository;
import com.yumrush.repository.PaymentRepository;
import com.yumrush.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Creates and updates payment records tied to orders.
 */
@Service
@RequiredArgsConstructor
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;

    @Transactional
    public PaymentResponse createPayment(CreatePaymentRequest request) {
        Long uid = SecurityUtils.requireCurrentUser().getId();
        Order order = orderRepository.findDetailedById(request.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + request.getOrderId()));
        if (!order.getUser().getId().equals(uid) && SecurityUtils.requireCurrentUser().getRole() != Role.ADMIN) {
            throw new ResourceNotFoundException("Order not found: " + request.getOrderId());
        }
        if (order.getPayment() != null) {
            throw new BadRequestException("Payment already exists for this order");
        }
        Payment pay = Payment.builder()
                .order(order)
                .amount(order.getTotalAmount())
                .status(PaymentStatus.PENDING)
                .build();
        pay = paymentRepository.save(pay);
        order.setPayment(pay);
        orderRepository.save(order);
        log.info("Payment pending: id={}, orderId={}", pay.getId(), order.getId());
        return toResponse(pay);
    }

    @Transactional
    public PaymentResponse markCompleted(Long paymentId) {
        Payment pay = loadOwnedOrAdmin(paymentId);
        if (pay.getStatus() != PaymentStatus.PENDING) {
            throw new BadRequestException("Only pending payments can be completed");
        }
        pay.setStatus(PaymentStatus.COMPLETED);
        log.info("Payment completed: id={}, orderId={}", pay.getId(), pay.getOrder().getId());
        return toResponse(paymentRepository.save(pay));
    }

    @Transactional
    public PaymentResponse markFailed(Long paymentId) {
        Payment pay = loadOwnedOrAdmin(paymentId);
        if (pay.getStatus() != PaymentStatus.PENDING) {
            throw new BadRequestException("Only pending payments can be marked failed");
        }
        pay.setStatus(PaymentStatus.FAILED);
        log.info("Payment failed: id={}, orderId={}", pay.getId(), pay.getOrder().getId());
        return toResponse(paymentRepository.save(pay));
    }

    @Transactional(readOnly = true)
    public PaymentResponse getById(Long paymentId) {
        return toResponse(loadOwnedOrAdmin(paymentId));
    }

    @Transactional(readOnly = true)
    public PaymentResponse getByOrderId(Long orderId) {
        Long uid = SecurityUtils.requireCurrentUser().getId();
        Order order = orderRepository.findDetailedById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
        if (!order.getUser().getId().equals(uid) && SecurityUtils.requireCurrentUser().getRole() != Role.ADMIN) {
            throw new ResourceNotFoundException("Order not found: " + orderId);
        }
        if (order.getPayment() == null) {
            throw new ResourceNotFoundException("No payment for order: " + orderId);
        }
        return toResponse(order.getPayment());
    }

    private Payment loadOwnedOrAdmin(Long paymentId) {
        Payment pay = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found: " + paymentId));
        Long uid = SecurityUtils.requireCurrentUser().getId();
        if (!pay.getOrder().getUser().getId().equals(uid) && SecurityUtils.requireCurrentUser().getRole() != Role.ADMIN) {
            throw new ResourceNotFoundException("Payment not found: " + paymentId);
        }
        return pay;
    }

    private PaymentResponse toResponse(Payment p) {
        return PaymentResponse.builder()
                .id(p.getId())
                .orderId(p.getOrder().getId())
                .amount(p.getAmount())
                .status(p.getStatus())
                .createdAt(p.getCreatedAt())
                .updatedAt(p.getUpdatedAt())
                .build();
    }
}
