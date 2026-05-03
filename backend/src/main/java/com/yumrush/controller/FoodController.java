package com.yumrush.controller;

import com.yumrush.dto.food.FoodItemRequest;
import com.yumrush.dto.food.FoodItemResponse;
import com.yumrush.service.FoodItemService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST API for food catalog (public reads; admin writes).
 */
@RestController
@RequestMapping("/api/foods")
public class FoodController {

    private final FoodItemService foodItemService;

    public FoodController(FoodItemService foodItemService) {
        this.foodItemService = foodItemService;
    }

    @GetMapping
    public List<FoodItemResponse> list(@RequestParam(required = false) Long categoryId) {
        if (categoryId != null) {
            return foodItemService.findByCategory(categoryId);
        }
        return foodItemService.findAll();
    }

    @GetMapping("/{id}")
    public FoodItemResponse get(@PathVariable Long id) {
        return foodItemService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public FoodItemResponse create(@Valid @RequestBody FoodItemRequest request) {
        return foodItemService.create(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public FoodItemResponse update(@PathVariable Long id, @Valid @RequestBody FoodItemRequest request) {
        return foodItemService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Long id) {
        foodItemService.delete(id);
    }
}
