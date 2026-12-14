package com.expenseflow.expenseflow.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.expenseflow.expenseflow.dto.CategoryRequest;
import com.expenseflow.expenseflow.dto.CategoryResponse;
import com.expenseflow.expenseflow.exception.CategoryAlreadyExistsException;
import com.expenseflow.expenseflow.exception.ResourceNotFoundException;
import com.expenseflow.expenseflow.model.Category;
import com.expenseflow.expenseflow.model.User;
import com.expenseflow.expenseflow.repository.CategoryRepository;

@Service
public class CategoryService {

    private final CategoryRepository repository;
    private final CurrentUserService currentUserService;

    public CategoryService(CategoryRepository repository, CurrentUserService currentUserService) {
        this.repository = repository;
        this.currentUserService = currentUserService;
    }

    private CategoryResponse toResponse(Category category) {
        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getType());
    }

    public CategoryResponse createCategory(CategoryRequest request) {
        Long userId = currentUserService.getCurrentUserId();

        if (repository.existsByNameAndTypeAndUserId(request.name().trim(), request.type(), userId)) {
            throw new IllegalArgumentException("Category already exists");
        }

        Category category = new Category();
        category.setName(request.name().trim());
        category.setType(request.type());

        var user = new User();
        user.setId(userId);
        category.setUser(user);

        return toResponse(repository.save(category));
    }

    public List<CategoryResponse> getAllCategories() {
        Long userId = currentUserService.getCurrentUserId();

        return repository.findAllByUserId(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public CategoryResponse updateCategory(Long id, CategoryRequest request) {

        Long userId = currentUserService.getCurrentUserId();

        Category category = repository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new CategoryAlreadyExistsException("Category already exists"));

        if (repository.existsByNameAndTypeAndUserIdAndIdNot(request.name().trim(), request.type(), userId, id)) {
            throw new IllegalArgumentException("Category already exists");
        }

        category.setName(request.name().trim());
        category.setType(request.type());

        return toResponse(repository.save(category));
    }

    public void deleteCategory(Long id) {
        Long userId = currentUserService.getCurrentUserId();

        Category category = repository.findByIdAndUserId(id, userId)
                .orElseThrow(() ->
                        new CategoryAlreadyExistsException("Category already exists"));

        repository.delete(category);
    }
}