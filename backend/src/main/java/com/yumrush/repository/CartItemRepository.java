package com.yumrush.repository;

import com.yumrush.model.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {

    Optional<CartItem> findByCartIdAndFoodItemId(Long cartId, Long foodItemId);

    void deleteByCartId(Long cartId);
}
