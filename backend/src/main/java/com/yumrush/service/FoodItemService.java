package com.yumrush.service;

import com.yumrush.dto.food.FoodItemRequest;
import com.yumrush.dto.food.FoodItemResponse;
import com.yumrush.exception.ResourceNotFoundException;
import com.yumrush.model.enums.FoodItemStatus;
import com.yumrush.model.Category;
import com.yumrush.model.FoodItem;
import com.yumrush.repository.CategoryRepository;
import com.yumrush.repository.FoodItemRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * CRUD for food catalog items.
 */
@Service
@RequiredArgsConstructor
public class FoodItemService {

    private static final Logger log = LoggerFactory.getLogger(FoodItemService.class);

    private final FoodItemRepository foodItemRepository;
    private final CategoryRepository categoryRepository;

    @Transactional(readOnly = true)
    public List<FoodItemResponse> findAll() {
        return foodItemRepository.findAllWithCategory().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public FoodItemResponse findById(Long id) {
        return toResponse(foodItemRepository.findByIdWithCategory(id)
                .orElseThrow(() -> new ResourceNotFoundException("Food item not found: " + id)));
    }

    @Transactional(readOnly = true)
    public List<FoodItemResponse> findByCategory(Long categoryId) {
        if (!categoryRepository.existsById(categoryId)) {
            throw new ResourceNotFoundException("Category not found: " + categoryId);
        }
        return foodItemRepository.findByCategoryIdWithCategory(categoryId).stream().map(this::toResponse).toList();
    }

    @Transactional
    public FoodItemResponse create(FoodItemRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + request.getCategoryId()));
        FoodItem item = FoodItem.builder()
                .name(request.getName().trim())
                .description(request.getDescription() != null ? request.getDescription().trim() : null)
                .price(request.getPrice())
                .status(request.getStatus() != null ? request.getStatus() : FoodItemStatus.AVAILABLE)
                .category(category)
                .build();
        item = foodItemRepository.save(item);
        log.info("Food item created: id={}, name={}", item.getId(), item.getName());
        return toResponse(item);
    }

    @Transactional
    public FoodItemResponse update(Long id, FoodItemRequest request) {
        FoodItem item = foodItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Food item not found: " + id));
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + request.getCategoryId()));
        item.setName(request.getName().trim());
        item.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        item.setPrice(request.getPrice());
        if (request.getStatus() != null) {
            item.setStatus(request.getStatus());
        }
        item.setCategory(category);
        log.info("Food item updated: id={}", id);
        return toResponse(foodItemRepository.save(item));
    }

    @Transactional
    public void delete(Long id) {
        if (!foodItemRepository.existsById(id)) {
            throw new ResourceNotFoundException("Food item not found: " + id);
        }
        foodItemRepository.deleteById(id);
        log.info("Food item deleted: id={}", id);
    }

    private FoodItemResponse toResponse(FoodItem f) {
        return FoodItemResponse.builder()
                .id(f.getId())
                .name(f.getName())
                .description(f.getDescription())
                .price(f.getPrice())
                .status(f.getStatus())
                .categoryId(f.getCategory().getId())
                .categoryName(f.getCategory().getName())
                .build();
    }
}
