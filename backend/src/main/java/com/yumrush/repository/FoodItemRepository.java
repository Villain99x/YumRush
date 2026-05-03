package com.yumrush.repository;

import com.yumrush.model.FoodItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface FoodItemRepository extends JpaRepository<FoodItem, Long> {

    @Query("SELECT DISTINCT f FROM FoodItem f JOIN FETCH f.category ORDER BY f.name")
    List<FoodItem> findAllWithCategory();

    @Query("SELECT f FROM FoodItem f JOIN FETCH f.category WHERE f.id = :id")
    Optional<FoodItem> findByIdWithCategory(Long id);

    @Query("SELECT DISTINCT f FROM FoodItem f JOIN FETCH f.category WHERE f.category.id = :categoryId ORDER BY f.name")
    List<FoodItem> findByCategoryIdWithCategory(Long categoryId);
}
