import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchCoupons = createAsyncThunk('coupons/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const response = await api.get('/admin/coupons', { params });
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Có lỗi xảy ra khi tải danh sách');
  }
});

export const createCoupon = createAsyncThunk('coupons/create', async (data, { rejectWithValue }) => {
  try {
    const response = await api.post('/admin/coupons', data);
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Có lỗi xảy ra khi tạo mã giảm giá');
  }
});

export const updateCoupon = createAsyncThunk('coupons/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await api.put(`/admin/coupons/${id}`, data);
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Có lỗi xảy ra khi cập nhật');
  }
});

export const toggleCouponStatus = createAsyncThunk('coupons/toggle', async (id, { rejectWithValue }) => {
  try {
    const response = await api.delete(`/admin/coupons/${id}`);
    return id; // Trả về ID để cập nhật state cục bộ
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Lỗi khi thay đổi trạng thái');
  }
});

const couponSlice = createSlice({
  name: 'coupons',
  initialState: {
    items: [],
    totalPages: 0,
    totalElements: 0,
    currentPage: 0,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchCoupons.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCoupons.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.content || [];
        state.totalPages = action.payload.totalPages || 0;
        state.totalElements = action.payload.totalElements || 0;
        state.currentPage = action.payload.pageNumber || 0;
        state.lastPage = action.payload.lastPage !== undefined ? action.payload.lastPage : true;
      })
      .addCase(fetchCoupons.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create
      .addCase(createCoupon.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
        state.totalElements += 1;
      })
      // Update
      .addCase(updateCoupon.fulfilled, (state, action) => {
        const index = state.items.findIndex(c => c.couponId === action.payload.couponId);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      // Toggle
      .addCase(toggleCouponStatus.fulfilled, (state, action) => {
        const id = action.payload;
        const coupon = state.items.find(c => c.couponId === id);
        if (coupon) {
          coupon.active = !coupon.active;
        }
      });
  }
});

export default couponSlice.reducer;
