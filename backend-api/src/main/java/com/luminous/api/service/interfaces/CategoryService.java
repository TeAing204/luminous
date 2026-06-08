package com.luminous.api.service.interfaces;

import com.luminous.api.payload.CategoryDTO;
import com.luminous.api.payload.response.PagedResponse;

import java.util.List;

public interface CategoryService {
    CategoryDTO createCategory(CategoryDTO categoryDTO);
    PagedResponse<CategoryDTO> getAllCategories(int pageNumber, int pageSize, String sortBy, String sortDir);
    List<CategoryDTO> getAllCategoriesList();
    List<CategoryDTO> getCategoryTree();
    CategoryDTO getCategoryById(Long categoryId);
    CategoryDTO updateCategory(Long categoryId, CategoryDTO categoryDTO);
    CategoryDTO deleteCategory(Long categoryId);
}
