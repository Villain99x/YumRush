package com.yumrush.service;

import com.yumrush.dto.category.CategoryRequest;
import com.yumrush.dto.category.CategoryResponse;
import com.yumrush.exception.ConflictException;
import com.yumrush.exception.ResourceNotFoundException;
import com.yumrush.model.Category;
import com.yumrush.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * CRUD for menu categories.
 */
@Service
@RequiredArgsConstructor
public class CategoryService {

    private static final Logger log = LoggerFactory.getLogger(CategoryService.class);

    private final CategoryRepository categoryRepository;

    @Transactional(readOnly = true)
    public List<CategoryResponse> findAll() {
        return categoryRepository.findAllWithFoodItems().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public CategoryResponse findById(Long id) {
        return toResponse(categoryRepository.findByIdWithFoodItems(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + id)));
    }

    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        if (categoryRepository.existsByNameIgnoreCase(request.getName().trim())) {
            throw new ConflictException("Category name already exists");
        }
        Category c = Category.builder()
                .name(request.getName().trim())
                .description(request.getDescription() != null ? request.getDescription().trim() : null)
                .build();
        c = categoryRepository.save(c);
        log.info("Category created: id={}, name={}", c.getId(), c.getName());
        return toResponse(c);
    }

    @Transactional
    public CategoryResponse update(Long id, CategoryRequest request) {
        Category c = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + id));
        String name = request.getName().trim();
        if (!c.getName().equalsIgnoreCase(name) && categoryRepository.existsByNameIgnoreCase(name)) {
            throw new ConflictException("Category name already exists");
        }
        c.setName(name);
        c.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        log.info("Category updated: id={}", id);
        return toResponse(categoryRepository.save(c));
    }

    @Transactional
    public void delete(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Category not found: " + id);
        }
        categoryRepository.deleteById(id);
        log.info("Category deleted: id={}", id);
    }

    private CategoryResponse toResponse(Category c) {
        long count = c.getFoodItems() == null ? 0 : c.getFoodItems().size();
        return CategoryResponse.builder()
                .id(c.getId())
                .name(c.getName())
                .description(c.getDescription())
                .foodItemCount(count)
                .build();
    }
}
