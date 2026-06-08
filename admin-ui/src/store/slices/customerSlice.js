import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// ==================== ASYNC THUNKS ====================

export const fetchCustomers = createAsyncThunk('customers/fetchAll', async (filters = {}, { rejectWithValue }) => {
  try {
    const params = { page: 0, size: 10, sortBy: 'createdAt', sortDir: 'desc', ...filters };
    const response = await api.get('/admin/customers', { params });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không thể tải danh sách khách hàng');
  }
});

export const fetchCustomerById = createAsyncThunk('customers/fetchById', async (id, { rejectWithValue }) => {
  try {
    const response = await api.get(`/admin/customers/${id}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Không tìm thấy khách hàng');
  }
});

export const toggleCustomerStatus = createAsyncThunk('customers/toggleStatus', async (id, { rejectWithValue }) => {
  try {
    const response = await api.put(`/admin/customers/${id}/status`);
    return { id, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Lỗi khi cập nhật trạng thái');
  }
});

export const updateCustomerNotes = createAsyncThunk('customers/updateNotes', async ({ id, notes }, { rejectWithValue }) => {
  try {
    const response = await api.put(`/admin/customers/${id}/notes`, { notes });
    return { id, notes, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Lỗi khi cập nhật ghi chú');
  }
});

// ==================== SLICE ====================

const customerSlice = createSlice({
  name: 'customers',
  initialState: {
    items: [],
    currentCustomer: null,
    pagination: { page: 0, size: 10, totalElements: 0, totalPages: 0 },
    loading: false,
    error: null,
    selectedIds: [],
  },
  reducers: {
    clearCustomerError: (state) => { state.error = null; },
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
      state.selectedIds = state.items.map(c => c.id);
    },
    deselectAll: (state) => { state.selectedIds = []; },
    setCurrentCustomer: (state, action) => { state.currentCustomer = action.payload; },
  },
  extraReducers: (builder) => {
    builder
      // Fetch All
      .addCase(fetchCustomers.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchCustomers.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.content || action.payload; // depending on Page mapping
        if (action.payload.content) {
          state.pagination = {
            pageNumber: action.payload.pageNumber || 0,
            pageSize: action.payload.pageSize || 10,
            totalElements: action.payload.totalElements || 0,
            totalPages: action.payload.totalPages || 0,
            lastPage: action.payload.lastPage !== undefined ? action.payload.lastPage : true
          };
        }
      })
      .addCase(fetchCustomers.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      // Fetch By ID
      .addCase(fetchCustomerById.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchCustomerById.fulfilled, (state, action) => { 
        state.loading = false;
        state.currentCustomer = action.payload; 
      })
      .addCase(fetchCustomerById.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      
      // Toggle Status
      .addCase(toggleCustomerStatus.fulfilled, (state, action) => {
         const customer = state.items.find(c => c.id === action.payload.id);
         if (customer) {
             customer.status = customer.status === 'ACTIVE' ? 'BANNED' : 'ACTIVE';
         }
         if (state.currentCustomer && state.currentCustomer.id === action.payload.id) {
             state.currentCustomer.status = state.currentCustomer.status === 'ACTIVE' ? 'BANNED' : 'ACTIVE';
         }
      })
      
      // Update Notes
      .addCase(updateCustomerNotes.fulfilled, (state, action) => {
         if (state.currentCustomer && state.currentCustomer.id === action.payload.id) {
             state.currentCustomer.adminNotes = action.payload.notes;
         }
      });
  },
});

export const {
  clearCustomerError, setSelectedIds, toggleSelectId,
  selectAll, deselectAll, setCurrentCustomer,
} = customerSlice.actions;

export default customerSlice.reducer;
