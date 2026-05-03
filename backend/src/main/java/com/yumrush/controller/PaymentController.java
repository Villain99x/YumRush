package com.yumrush.controller;

import com.yumrush.dto.payment.CreatePaymentRequest;
import com.yumrush.dto.payment.PaymentResponse;
import com.yumrush.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

/**
 * Payments for orders (simulate gateway completion / failure).
 */
@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PaymentResponse create(@Valid @RequestBody CreatePaymentRequest request) {
        return paymentService.createPayment(request);
    }

    @GetMapping("/{id}")
    public PaymentResponse get(@PathVariable Long id) {
        return paymentService.getById(id);
    }

    @GetMapping("/by-order/{orderId}")
    public PaymentResponse byOrder(@PathVariable Long orderId) {
        return paymentService.getByOrderId(orderId);
    }

    @PostMapping("/{id}/complete")
    public PaymentResponse complete(@PathVariable Long id) {
        return paymentService.markCompleted(id);
    }

    @PostMapping("/{id}/fail")
    public PaymentResponse fail(@PathVariable Long id) {
        return paymentService.markFailed(id);
    }
}
