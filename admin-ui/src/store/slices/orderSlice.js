import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// Fetch paginated list
export const fetchOrders = createAsyncThunk(
  'orders/fetchList',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/orders', { params });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Lỗi khi tải danh sách đơn hàng');
    }
  }
);

// Fetch order details
export const fetchOrderById = createAsyncThunk(
  'orders/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/admin/orders/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Lỗi khi tải thông tin đơn hàng');
    }
  }
);

const initialState = {
  items: [],
  currentOrder: null,
  pagination: {
    pageNumber: 0,
    pageSize: 10,
    totalPages: 0,
    totalElements: 0,
    lastPage: true
  },
  loading: false,
  error: null,
};

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    addRealtimeOrder: (state, action) => {
      // Add the new order to the beginning of the list
      state.items = [action.payload, ...state.items];
      // Keep the list size to pageSize
      if (state.items.length > state.pagination.pageSize) {
        state.items.pop();
      }
      // Update pagination
      state.pagination.totalElements += 1;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch List
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.content || [];
        state.pagination = {
          pageNumber: action.payload.pageNumber || 0,
          pageSize: action.payload.pageSize || 10,
          totalPages: action.payload.totalPages || 0,
          totalElements: action.payload.totalElements || 0,
          lastPage: action.payload.lastPage || true
        };
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch By Id
      .addCase(fetchOrderById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload;
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { addRealtimeOrder } = orderSlice.actions;
export default orderSlice.reducer;
