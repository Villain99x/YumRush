package com.yumrush.service;

import com.yumrush.dto.cart.AddCartItemRequest;
import com.yumrush.dto.cart.CartItemResponse;
import com.yumrush.dto.cart.CartResponse;
import com.yumrush.dto.cart.UpdateCartItemRequest;
import com.yumrush.exception.BadRequestException;
import com.yumrush.exception.ResourceNotFoundException;
import com.yumrush.model.Cart;
import com.yumrush.model.CartItem;
import com.yumrush.model.FoodItem;
import com.yumrush.model.enums.FoodItemStatus;
import com.yumrush.repository.CartItemRepository;
import com.yumrush.repository.CartRepository;
import com.yumrush.repository.FoodItemRepository;
import com.yumrush.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Cart operations for the currently authenticated customer.
 */
@Service
@RequiredArgsConstructor
public class CartService {

    private static final Logger log = LoggerFactory.getLogger(CartService.class);

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final FoodItemRepository foodItemRepository;

    @Transactional(readOnly = true)
    public CartResponse getMyCart() {
        Long userId = SecurityUtils.requireCurrentUser().getId();
        Cart cart = cartRepository.findByUser_Id(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found for user"));
        return toResponse(cart);
    }

    @Transactional
    public CartResponse addItem(AddCartItemRequest request) {
        Long userId = SecurityUtils.requireCurrentUser().getId();
        Cart cart = cartRepository.findByUser_Id(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found for user"));
        FoodItem food = foodItemRepository.findById(request.getFoodItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Food item not found: " + request.getFoodItemId()));
        if (food.getStatus() != FoodItemStatus.AVAILABLE) {
            throw new BadRequestException("Food item is not available for ordering");
        }
        int qty = request.getQuantity() > 0 ? request.getQuantity() : 1;
        CartItem line = cartItemRepository.findByCartIdAndFoodItemId(cart.getId(), food.getId()).orElse(null);
        if (line == null) {
            line = CartItem.builder().cart(cart).foodItem(food).quantity(qty).build();
            cart.getItems().add(line);
        } else {
            line.setQuantity(line.getQuantity() + qty);
        }
        cartRepository.save(cart);
        log.debug("Cart {} updated: foodItemId={}, deltaQty={}", cart.getId(), food.getId(), qty);
        return toResponse(cartRepository.findByUser_Id(userId).orElseThrow());
    }

    @Transactional
    public CartResponse updateItem(Long cartItemId, UpdateCartItemRequest request) {
        Long userId = SecurityUtils.requireCurrentUser().getId();
        Cart cart = cartRepository.findByUser_Id(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found for user"));
        CartItem line = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart line not found: " + cartItemId));
        if (!line.getCart().getId().equals(cart.getId())) {
            throw new BadRequestException("Cart line does not belong to your cart");
        }
        line.setQuantity(request.getQuantity());
        cartItemRepository.save(line);
        log.debug("Cart line {} quantity set to {}", cartItemId, request.getQuantity());
        return toResponse(cartRepository.findByUser_Id(userId).orElseThrow());
    }

    @Transactional
    public CartResponse removeItem(Long cartItemId) {
        Long userId = SecurityUtils.requireCurrentUser().getId();
        Cart cart = cartRepository.findByUser_Id(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found for user"));
        CartItem line = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart line not found: " + cartItemId));
        if (!line.getCart().getId().equals(cart.getId())) {
            throw new BadRequestException("Cart line does not belong to your cart");
        }
        cart.getItems().remove(line);
        cartItemRepository.delete(line);
        log.debug("Removed cart line {}", cartItemId);
        return toResponse(cartRepository.findByUser_Id(userId).orElseThrow());
    }

    @Transactional
    public CartResponse clear() {
        Long userId = SecurityUtils.requireCurrentUser().getId();
        Cart cart = cartRepository.findByUser_Id(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found for user"));
        cart.getItems().clear();
        cartRepository.save(cart);
        log.info("Cart cleared for user {}", userId);
        return toResponse(cart);
    }

    private CartResponse toResponse(Cart cart) {
        BigDecimal subtotal = BigDecimal.ZERO;
        var lines = cart.getItems().stream()
                .map(li -> {
                    BigDecimal unit = li.getFoodItem().getPrice();
                    BigDecimal lineTotal = unit.multiply(BigDecimal.valueOf(li.getQuantity())).setScale(2, RoundingMode.HALF_UP);
                    return CartItemResponse.builder()
                            .id(li.getId())
                            .foodItemId(li.getFoodItem().getId())
                            .foodName(li.getFoodItem().getName())
                            .quantity(li.getQuantity())
                            .unitPrice(unit)
                            .lineTotal(lineTotal)
                            .build();
                })
                .toList();
        for (CartItemResponse r : lines) {
            subtotal = subtotal.add(r.getLineTotal());
        }
        subtotal = subtotal.setScale(2, RoundingMode.HALF_UP);
        return CartResponse.builder()
                .id(cart.getId())
                .items(lines)
                .subtotal(subtotal)
                .build();
    }
}
