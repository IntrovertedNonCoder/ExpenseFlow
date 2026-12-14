
package com.expenseflow.expenseflow.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.expenseflow.expenseflow.dto.CategoryRequest;
import com.expenseflow.expenseflow.dto.CategoryResponse;
import com.expenseflow.expenseflow.exception.CategoryAlreadyExistsException;
import com.expenseflow.expenseflow.exception.CategoryInUseException;
import com.expenseflow.expenseflow.exception.ResourceNotFoundException;
import com.expenseflow.expenseflow.model.Category;
import com.expenseflow.expenseflow.model.User;
import com.expenseflow.expenseflow.repository.CategoryRepository;
import com.expenseflow.expenseflow.repository.TransactionRepository;

@Service
@Transactional
public class CategoryService {

    private final CategoryRepository repository;
    private final CurrentUserService currentUserService;
    private final TransactionRepository transactionRepository;

    public CategoryService(
            CategoryRepository repository,
            CurrentUserService currentUserService,
            TransactionRepository transactionRepository) {
        this.repository = repository;
        this.currentUserService = currentUserService;
        this.transactionRepository = transactionRepository;
    }

    private CategoryResponse toResponse(Category category) {
        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getType()
        );
    }

    public CategoryResponse createCategory(CategoryRequest request) {
        Long userId = currentUserService.getCurrentUserId();

        if (repository.existsByNameAndTypeAndUserId(
                request.name().trim(), request.type(), userId)) {
            throw new CategoryAlreadyExistsException(
                    "Category already exists");
        }

        Category category = new Category();
        category.setName(request.name().trim());
        category.setType(request.type());

        User user = new User();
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

    public CategoryResponse updateCategory(
            Long id, CategoryRequest request) {

        Long userId = currentUserService.getCurrentUserId();

        Category category = repository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        if (category.getType() != request.type() && transactionRepository.existsByCategoryIdAndUserId(id, userId)) {
            throw new CategoryInUseException("Cannot change the type of a category that has transactions");
        }

        if (repository.existsByNameAndTypeAndUserIdAndIdNot(request.name().trim(), request.type(), userId, id)) {
            throw new CategoryAlreadyExistsException("Category already exists");
        }

        category.setName(request.name().trim());
        category.setType(request.type());

        return toResponse(repository.save(category));
    }

    public void deleteCategory(Long id) {
        Long userId = currentUserService.getCurrentUserId();

        Category category = repository.findByIdAndUserId(id, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Category not found"));

        if (transactionRepository.existsByCategoryIdAndUserId(id, userId)) {
            throw new CategoryInUseException(
                    "Cannot delete a category that has transactions");
        }

        repository.delete(category);
    }
}
