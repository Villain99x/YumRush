package com.yumrush.repository;

import com.yumrush.model.Cart;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CartRepository extends JpaRepository<Cart, Long> {

    /** Loads cart with line items and food metadata in one round trip. */
    @EntityGraph(attributePaths = {"items", "items.foodItem", "items.foodItem.category"})
    Optional<Cart> findByUser_Id(Long userId);
}
