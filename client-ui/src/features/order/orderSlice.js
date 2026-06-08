import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// ==================== ASYNC THUNKS ====================

// Đặt hàng
export const placeOrder = createAsyncThunk(
  'order/placeOrder',
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await api.post('/orders', orderData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Đặt hàng thất bại. Vui lòng thử lại.'
      );
    }
  }
);

// Đặt hàng cho khách vãng lai (không cần đăng nhập)
export const placeGuestOrder = createAsyncThunk(
  'order/placeGuestOrder',
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await api.post('/public/orders/guest', orderData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Đặt hàng thất bại. Vui lòng thử lại.'
      );
    }
  }
);

// Lấy danh sách đơn hàng của tôi
export const fetchMyOrders = createAsyncThunk(
  'order/fetchMyOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/orders');
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Không thể tải danh sách đơn hàng'
      );
    }
  }
);

// Lấy chi tiết 1 đơn hàng
export const fetchOrderDetail = createAsyncThunk(
  'order/fetchOrderDetail',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/orders/${orderId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Không thể tải chi tiết đơn hàng'
      );
    }
  }
);

// Hủy đơn hàng
export const cancelOrder = createAsyncThunk(
  'order/cancelOrder',
  async (orderId, { rejectWithValue }) => {
    try {
      await api.put(`/orders/${orderId}/cancel`);
      return orderId; // Trả về ID để cập nhật state
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Không thể hủy đơn hàng'
      );
    }
  }
);

// ==================== SLICE ====================

const orderSlice = createSlice({
  name: 'order',
  initialState: {
    orders: [],           // Danh sách đơn hàng
    currentOrder: null,   // Đơn hàng vừa đặt hoặc đang xem chi tiết
    loading: false,
    error: null,
    placeOrderSuccess: false,
  },
  reducers: {
    clearOrderError: (state) => {
      state.error = null;
    },
    clearPlaceOrderSuccess: (state) => {
      state.placeOrderSuccess = false;
      state.currentOrder = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ===== PLACE ORDER =====
      .addCase(placeOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.placeOrderSuccess = false;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload;
        state.placeOrderSuccess = true;
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ===== PLACE GUEST ORDER =====
      .addCase(placeGuestOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.placeOrderSuccess = false;
      })
      .addCase(placeGuestOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload;
        state.placeOrderSuccess = true;
      })
      .addCase(placeGuestOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ===== FETCH MY ORDERS =====
      .addCase(fetchMyOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ===== FETCH ORDER DETAIL =====
      .addCase(fetchOrderDetail.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchOrderDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload;
      })
      .addCase(fetchOrderDetail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ===== CANCEL ORDER =====
      .addCase(cancelOrder.fulfilled, (state, action) => {
        const canceledId = action.payload;
        const order = state.orders.find(o => o.orderId === canceledId);
        if (order) {
          order.status = 'CANCELED';
        }
        if (state.currentOrder?.orderId === canceledId) {
          state.currentOrder.status = 'CANCELED';
        }
      })
      .addCase(cancelOrder.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearOrderError, clearPlaceOrderSuccess } = orderSlice.actions;
export default orderSlice.reducer;
