import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// ==================== ASYNC THUNKS ====================

export const fetchBrands = createAsyncThunk('brands/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const response = await api.get('/public/brands', { params });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể tải thương hiệu');
  }
});

export const fetchBrandsList = createAsyncThunk('brands/fetchList', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/public/brands/all');
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể tải danh sách thương hiệu');
  }
});

export const createBrand = createAsyncThunk('brands/create', async (brandData, { rejectWithValue }) => {
  try {
    const response = await api.post('/admin/brands', brandData);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể tạo thương hiệu');
  }
});

export const updateBrand = createAsyncThunk('brands/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await api.put(`/admin/brands/${id}`, data);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể cập nhật thương hiệu');
  }
});

export const deleteBrand = createAsyncThunk('brands/delete', async (id, { rejectWithValue }) => {
  try {
    const response = await api.delete(`/admin/brands/${id}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể xoá thương hiệu');
  }
});

// ==================== SLICE ====================

const brandSlice = createSlice({
  name: 'brands',
  initialState: {
    items: [],
    list: [], // Non-paginated list for dropdowns
    pagination: { pageNumber: 0, pageSize: 10, totalPages: 0, totalElements: 0, lastPage: true },
    loading: false,
    error: null,
  },
  reducers: {
    clearBrandError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Paged
      .addCase(fetchBrands.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBrands.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.content || action.payload; // fallback for unhandled
        state.pagination = {
          pageNumber: action.payload.pageNumber || 0,
          pageSize: action.payload.pageSize || 10,
          totalPages: action.payload.totalPages || 0,
          totalElements: action.payload.totalElements || 0,
          lastPage: action.payload.lastPage !== undefined ? action.payload.lastPage : true
        };
      })
      .addCase(fetchBrands.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch List
      .addCase(fetchBrandsList.fulfilled, (state, action) => {
        state.list = action.payload;
      })

      // Create
      .addCase(createBrand.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(createBrand.rejected, (state, action) => {
        state.error = action.payload;
      })

      // Update
      .addCase(updateBrand.fulfilled, (state, action) => {
        const index = state.items.findIndex(b => b.brandId === action.payload.brandId);
        if (index !== -1) state.items[index] = action.payload;
      })

      // Delete
      .addCase(deleteBrand.fulfilled, (state, action) => {
        state.items = state.items.filter(b => b.brandId !== action.payload.brandId);
      });
  },
});

export const { clearBrandError } = brandSlice.actions;
export default brandSlice.reducer;
