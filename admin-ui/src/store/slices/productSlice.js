import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// ==================== ASYNC THUNKS ====================

export const fetchProducts = createAsyncThunk('products/fetchAll', async (filters = {}, { rejectWithValue }) => {
  try {
    const params = { pageNumber: 0, pageSize: 10, sortBy: 'createdAt', sortDir: 'desc', ...filters };
    const response = await api.get('/public/products', { params });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể tải sản phẩm');
  }
});

export const fetchProductById = createAsyncThunk('products/fetchById', async (id, { rejectWithValue }) => {
  try {
    const response = await api.get(`/public/products/${id}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không tìm thấy sản phẩm');
  }
});

export const searchProducts = createAsyncThunk('products/search', async (filters = {}, { rejectWithValue }) => {
  try {
    const params = { page: 0, size: 10, ...filters };
    const response = await api.get('/public/products/search', { params });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Tìm kiếm thất bại');
  }
});

export const createProduct = createAsyncThunk('products/create', async (productData, { rejectWithValue }) => {
  try {
    const response = await api.post('/admin/products', productData);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể tạo sản phẩm');
  }
});

export const updateProduct = createAsyncThunk('products/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await api.put(`/admin/products/${id}`, data);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể cập nhật sản phẩm');
  }
});

export const softDeleteProduct = createAsyncThunk('products/softDelete', async (id, { rejectWithValue }) => {
  try {
    const response = await api.delete(`/admin/products/${id}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể xóa sản phẩm');
  }
});

export const batchDeleteProducts = createAsyncThunk('products/batchDelete', async (ids, { rejectWithValue }) => {
  try {
    const response = await api.post('/admin/products/batch-delete', { ids });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Xóa hàng loạt thất bại');
  }
});

export const restoreProduct = createAsyncThunk('products/restore', async (id, { rejectWithValue }) => {
  try {
    const response = await api.put(`/admin/products/${id}/restore`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể khôi phục sản phẩm');
  }
});

export const batchRestoreProducts = createAsyncThunk('products/batchRestore', async (ids, { rejectWithValue }) => {
  try {
    const response = await api.post('/admin/products/batch-restore', { ids });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Khôi phục hàng loạt thất bại');
  }
});

export const fetchTrashProducts = createAsyncThunk('products/fetchTrash', async ({ pageNumber = 0, pageSize = 10 } = {}, { rejectWithValue }) => {
  try {
    const response = await api.get('/admin/products/trash', { params: { pageNumber, pageSize } });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể tải thùng rác');
  }
});

export const permanentDeleteProduct = createAsyncThunk('products/permanentDelete', async (id, { rejectWithValue }) => {
  try {
    const response = await api.delete(`/admin/products/${id}/permanent`);
    return { id, ...response.data };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể xóa vĩnh viễn');
  }
});

export const fetchVariantOptions = createAsyncThunk('products/fetchVariantOptions', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/public/variant-options');
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể tải biến thể');
  }
});

export const generateAIDescription = createAsyncThunk('products/generateAIDescription', async (productInfo, { rejectWithValue }) => {
  try {
    const response = await api.post('/admin/products/generate-description', productInfo);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'AI không thể sinh mô tả. Vui lòng thử lại!');
  }
});

// ==================== SLICE ====================

const productSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    trashItems: [],
    currentProduct: null,
    variantOptions: [],
    pagination: { pageNumber: 0, pageSize: 10, totalElements: 0, totalPages: 0, lastPage: true },
    trashPagination: { pageNumber: 0, pageSize: 10, totalElements: 0, totalPages: 0, lastPage: true },
    loading: false,
    error: null,
    selectedIds: [],
    viewMode: 'active', // 'active' | 'trash'
  },
  reducers: {
    clearProductError: (state) => { state.error = null; },
    setSelectedIds: (state, action) => { state.selectedIds = action.payload; },
    toggleSelectId: (state, action) => {
      const id = action.payload;
      if (state.selectedIds.includes(id)) {
        state.selectedIds = state.selectedIds.filter(i => i !== id);
      } else {
        state.selectedIds.push(id);
      }
    },
    selectAll: (state) => {
      const items = state.viewMode === 'trash' ? state.trashItems : state.items;
      state.selectedIds = items.map(p => p.productId);
    },
    deselectAll: (state) => { state.selectedIds = []; },
    setViewMode: (state, action) => {
      state.viewMode = action.payload;
      state.selectedIds = [];
    },
    setCurrentProduct: (state, action) => { state.currentProduct = action.payload; },
  },
  extraReducers: (builder) => {
    builder
      // Fetch All
      .addCase(fetchProducts.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.content;
        state.pagination = {
          pageNumber: action.payload.pageNumber,
          pageSize: action.payload.pageSize,
          totalElements: action.payload.totalElements,
          totalPages: action.payload.totalPages,
          lastPage: action.payload.lastPage,
        };
      })
      .addCase(fetchProducts.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      // Fetch By ID
      .addCase(fetchProductById.fulfilled, (state, action) => { state.currentProduct = action.payload; })

      // Search
      .addCase(searchProducts.pending, (state) => { state.loading = true; })
      .addCase(searchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.content;
        state.pagination = {
          pageNumber: action.payload.pageNumber, pageSize: action.payload.pageSize,
          totalElements: action.payload.totalElements, totalPages: action.payload.totalPages,
          lastPage: action.payload.lastPage,
        };
      })
      .addCase(searchProducts.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      // Create
      .addCase(createProduct.fulfilled, (state, action) => { state.items.unshift(action.payload); })

      // Update
      .addCase(updateProduct.fulfilled, (state, action) => {
        const idx = state.items.findIndex(p => p.productId === action.payload.productId);
        if (idx !== -1) state.items[idx] = action.payload;
      })

      // Trash
      .addCase(fetchTrashProducts.pending, (state) => { state.loading = true; })
      .addCase(fetchTrashProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.trashItems = action.payload.content;
        state.trashPagination = {
          pageNumber: action.payload.pageNumber, pageSize: action.payload.pageSize,
          totalElements: action.payload.totalElements, totalPages: action.payload.totalPages,
          lastPage: action.payload.lastPage,
        };
      })
      .addCase(fetchTrashProducts.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      // Variant Options
      .addCase(fetchVariantOptions.fulfilled, (state, action) => { state.variantOptions = action.payload; })

      // Soft Delete (single)
      .addCase(softDeleteProduct.fulfilled, (state, action) => {
        state.items = state.items.filter(p => p.productId !== action.payload.productId);
      })

      // Batch Delete
      .addCase(batchDeleteProducts.fulfilled, (state) => { state.selectedIds = []; })

      // Restore (single)
      .addCase(restoreProduct.fulfilled, (state, action) => {
        state.trashItems = state.trashItems.filter(p => p.productId !== action.payload.productId);
      })

      // Batch Restore
      .addCase(batchRestoreProducts.fulfilled, (state) => { state.selectedIds = []; })

      // Permanent Delete
      .addCase(permanentDeleteProduct.fulfilled, (state, action) => {
        state.trashItems = state.trashItems.filter(p => p.productId !== action.payload.id);
      });
  },
});

export const {
  clearProductError, setSelectedIds, toggleSelectId,
  selectAll, deselectAll, setViewMode, setCurrentProduct,
} = productSlice.actions;

export default productSlice.reducer;
