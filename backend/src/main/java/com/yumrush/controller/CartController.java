package com.yumrush.controller;

import com.yumrush.dto.cart.AddCartItemRequest;
import com.yumrush.dto.cart.CartResponse;
import com.yumrush.dto.cart.UpdateCartItemRequest;
import com.yumrush.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

/**
 * Shopping cart for the authenticated user.
 */
@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public CartResponse get() {
        return cartService.getMyCart();
    }

    @PostMapping("/items")
    public CartResponse add(@Valid @RequestBody AddCartItemRequest request) {
        return cartService.addItem(request);
    }

    @PatchMapping("/items/{cartItemId}")
    public CartResponse update(@PathVariable Long cartItemId, @Valid @RequestBody UpdateCartItemRequest request) {
        return cartService.updateItem(cartItemId, request);
    }

    @DeleteMapping("/items/{cartItemId}")
    public CartResponse remove(@PathVariable Long cartItemId) {
        return cartService.removeItem(cartItemId);
    }

    @DeleteMapping
    public CartResponse clear() {
        return cartService.clear();
    }
}
