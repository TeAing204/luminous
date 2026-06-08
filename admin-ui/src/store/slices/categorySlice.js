import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// ==================== ASYNC THUNKS ====================

export const fetchCategories = createAsyncThunk('categories/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const response = await api.get('/public/categories', { params });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể tải danh mục');
  }
});

export const fetchCategoriesList = createAsyncThunk('categories/fetchList', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/public/categories/all');
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể tải danh sách danh mục');
  }
});

export const fetchCategoryTree = createAsyncThunk('categories/fetchTree', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/public/categories/tree');
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể tải cây danh mục');
  }
});

export const createCategory = createAsyncThunk('categories/create', async (categoryData, { rejectWithValue }) => {
  try {
    const response = await api.post('/admin/categories', categoryData);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể tạo danh mục');
  }
});

export const updateCategory = createAsyncThunk('categories/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await api.put(`/admin/categories/${id}`, data);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể cập nhật danh mục');
  }
});

export const deleteCategory = createAsyncThunk('categories/delete', async (id, { rejectWithValue }) => {
  try {
    const response = await api.delete(`/admin/categories/${id}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể xoá danh mục');
  }
});

// ==================== SLICE ====================

const categorySlice = createSlice({
  name: 'categories',
  initialState: {
    items: [],
    list: [], // Non-paginated list for dropdowns
    tree: [],
    pagination: { pageNumber: 0, pageSize: 10, totalPages: 0, totalElements: 0, lastPage: true },
    loading: false,
    error: null,
  },
  reducers: {
    clearCategoryError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Paged
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.content || action.payload; // fallback
        state.pagination = {
          pageNumber: action.payload.pageNumber || 0,
          pageSize: action.payload.pageSize || 10,
          totalPages: action.payload.totalPages || 0,
          totalElements: action.payload.totalElements || 0,
          lastPage: action.payload.lastPage !== undefined ? action.payload.lastPage : true
        };
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch List
      .addCase(fetchCategoriesList.fulfilled, (state, action) => {
        state.list = action.payload;
      })

      // Fetch Tree
      .addCase(fetchCategoryTree.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCategoryTree.fulfilled, (state, action) => {
        state.loading = false;
        state.tree = action.payload;
      })
      .addCase(fetchCategoryTree.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create
      .addCase(createCategory.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(createCategory.rejected, (state, action) => {
        state.error = action.payload;
      })

      // Update
      .addCase(updateCategory.fulfilled, (state, action) => {
        const index = state.items.findIndex(c => c.categoryId === action.payload.categoryId);
        if (index !== -1) state.items[index] = action.payload;
      })

      // Delete
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.items = state.items.filter(c => c.categoryId !== action.payload.categoryId);
      });
  },
});

export const { clearCategoryError } = categorySlice.actions;
export default categorySlice.reducer;
