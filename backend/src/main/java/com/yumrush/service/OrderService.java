package com.yumrush.service;

import com.yumrush.dto.order.OrderItemResponse;
import com.yumrush.dto.order.OrderResponse;
import com.yumrush.dto.order.UpdateOrderStatusRequest;
import com.yumrush.exception.BadRequestException;
import com.yumrush.exception.ResourceNotFoundException;
import com.yumrush.model.*;
import com.yumrush.model.enums.FoodItemStatus;
import com.yumrush.model.enums.OrderStatus;
import com.yumrush.model.enums.Role;
import com.yumrush.repository.CartRepository;
import com.yumrush.repository.OrderRepository;
import com.yumrush.repository.UserRepository;
import com.yumrush.security.UserPrincipal;
import com.yumrush.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

/**
 * Checkout from cart, order queries, and admin status transitions.
 */
@Service
@RequiredArgsConstructor
public class OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final UserRepository userRepository;

    @Transactional
    public OrderResponse placeOrderFromMyCart() {
        UserPrincipal me = SecurityUtils.requireCurrentUser();
        User user = userRepository.findById(me.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Cart cart = cartRepository.findByUser_Id(me.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found"));
        if (cart.getItems() == null || cart.getItems().isEmpty()) {
            throw new BadRequestException("Cart is empty");
        }
        BigDecimal total = BigDecimal.ZERO;
        List<OrderItem> lines = new ArrayList<>();
        for (CartItem ci : new ArrayList<>(cart.getItems())) {
            FoodItem food = ci.getFoodItem();
            if (food.getStatus() != FoodItemStatus.AVAILABLE) {
                throw new BadRequestException("Item not available: " + food.getName());
            }
            BigDecimal unit = food.getPrice();
            BigDecimal lineTotal = unit.multiply(BigDecimal.valueOf(ci.getQuantity())).setScale(2, RoundingMode.HALF_UP);
            total = total.add(lineTotal);
            lines.add(OrderItem.builder()
                    .foodItem(food)
                    .quantity(ci.getQuantity())
                    .unitPrice(unit.setScale(2, RoundingMode.HALF_UP))
                    .build());
        }
        total = total.setScale(2, RoundingMode.HALF_UP);
        Order order = Order.builder()
                .user(user)
                .status(OrderStatus.PLACED)
                .totalAmount(total)
                .build();
        for (OrderItem li : lines) {
            li.setOrder(order);
            order.getItems().add(li);
        }
        cart.getItems().clear();
        cartRepository.save(cart);
        order = orderRepository.save(order);
        log.info("Order placed: id={}, userId={}, total={}", order.getId(), user.getId(), total);
        return toResponse(orderRepository.findDetailedById(order.getId()).orElse(order));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> myOrders() {
        Long userId = SecurityUtils.requireCurrentUser().getId();
        return orderRepository.findByUser_IdOrderByCreatedAtDesc(userId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrder(Long orderId) {
        Order order = orderRepository.findDetailedById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
        assertCanView(order);
        return toResponse(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> allOrdersForAdmin() {
        requireAdmin();
        return orderRepository.findAllByOrderByCreatedAtDesc().stream().map(o -> {
            Order full = orderRepository.findDetailedById(o.getId()).orElse(o);
            return toResponse(full);
        }).toList();
    }

    @Transactional
    public OrderResponse updateStatus(Long orderId, UpdateOrderStatusRequest request) {
        requireAdmin();
        Order order = orderRepository.findDetailedById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
        order.setStatus(request.getStatus());
        log.info("Order {} status -> {}", orderId, request.getStatus());
        return toResponse(orderRepository.save(order));
    }

    private void assertCanView(Order order) {
        UserPrincipal me = SecurityUtils.requireCurrentUser();
        if (me.getRole() == Role.ADMIN) {
            return;
        }
        if (!order.getUser().getId().equals(me.getId())) {
            throw new ResourceNotFoundException("Order not found: " + order.getId());
        }
    }

    private void requireAdmin() {
        if (SecurityUtils.requireCurrentUser().getRole() != Role.ADMIN) {
            throw new BadRequestException("Admin only");
        }
    }

    private OrderResponse toResponse(Order o) {
        List<OrderItemResponse> items = o.getItems().stream()
                .map(li -> OrderItemResponse.builder()
                        .id(li.getId())
                        .foodItemId(li.getFoodItem().getId())
                        .foodName(li.getFoodItem().getName())
                        .quantity(li.getQuantity())
                        .unitPrice(li.getUnitPrice())
                        .lineTotal(li.getUnitPrice().multiply(BigDecimal.valueOf(li.getQuantity())).setScale(2, RoundingMode.HALF_UP))
                        .build())
                .toList();
        Payment p = o.getPayment();
        return OrderResponse.builder()
                .id(o.getId())
                .userId(o.getUser().getId())
                .userEmail(o.getUser().getEmail())
                .status(o.getStatus())
                .totalAmount(o.getTotalAmount())
                .createdAt(o.getCreatedAt())
                .items(items)
                .paymentId(p != null ? p.getId() : null)
                .paymentStatus(p != null ? p.getStatus() : null)
                .build();
    }
}
