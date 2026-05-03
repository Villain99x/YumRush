package com.yumrush.repository;

import com.yumrush.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    boolean existsByNameIgnoreCase(String name);

    @Query("SELECT DISTINCT c FROM Category c LEFT JOIN FETCH c.foodItems")
    List<Category> findAllWithFoodItems();

    @Query("SELECT DISTINCT c FROM Category c LEFT JOIN FETCH c.foodItems WHERE c.id = :id")
    Optional<Category> findByIdWithFoodItems(Long id);
}
