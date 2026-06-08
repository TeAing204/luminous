import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchStaff = createAsyncThunk('staff/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const response = await api.get('/admin/staff', { params });
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Có lỗi xảy ra khi lấy danh sách nhân viên');
  }
});

export const createStaff = createAsyncThunk('staff/create', async (data, { rejectWithValue }) => {
  try {
    const response = await api.post('/admin/staff', data);
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Có lỗi xảy ra khi tạo nhân viên');
  }
});

export const fetchStaffById = createAsyncThunk('staff/fetchById', async (id, { rejectWithValue }) => {
  try {
    const response = await api.get(`/admin/staff/${id}`);
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Có lỗi xảy ra khi lấy thông tin nhân viên');
  }
});

export const updateStaff = createAsyncThunk('staff/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await api.put(`/admin/staff/${id}`, data);
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Có lỗi xảy ra khi cập nhật nhân viên');
  }
});

export const toggleStaffStatus = createAsyncThunk('staff/toggleStatus', async (id, { rejectWithValue }) => {
  try {
    const response = await api.patch(`/admin/staff/${id}/toggle-status`);
    return id; // Trả về id để cập nhật local state
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Có lỗi xảy ra khi đổi trạng thái');
  }
});

const staffSlice = createSlice({
  name: 'staff',
  initialState: {
    data: [], // Mảng content của Page
    currentStaff: null, // Thông tin chi tiết 1 nhân viên
    totalPages: 0,
    totalElements: 0,
    currentPage: 0,
    loading: false,
    loadingDetail: false, // loading riêng cho xem chi tiết
    error: null,
  },
  reducers: {
    clearCurrentStaff: (state) => {
      state.currentStaff = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchStaff.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStaff.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload.content || [];
        state.totalPages = action.payload.totalPages || 0;
        state.totalElements = action.payload.totalElements || 0;
        state.currentPage = action.payload.pageNumber || 0;
        state.lastPage = action.payload.lastPage !== undefined ? action.payload.lastPage : true;
      })
      .addCase(fetchStaff.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch By Id
      .addCase(fetchStaffById.pending, (state) => {
        state.loadingDetail = true;
        state.error = null;
      })
      .addCase(fetchStaffById.fulfilled, (state, action) => {
        state.loadingDetail = false;
        state.currentStaff = action.payload;
      })
      .addCase(fetchStaffById.rejected, (state, action) => {
        state.loadingDetail = false;
        state.error = action.payload;
      })
      // Create
      .addCase(createStaff.fulfilled, (state, action) => {
        state.data.unshift(action.payload);
        state.totalElements += 1;
      })
      // Update
      .addCase(updateStaff.fulfilled, (state, action) => {
        const index = state.data.findIndex((s) => s.userId === action.payload.userId);
        if (index !== -1) {
          state.data[index] = action.payload;
        }
        if (state.currentStaff && state.currentStaff.userId === action.payload.userId) {
          state.currentStaff = action.payload; // Cập nhật luôn form chi tiết
        }
      })
      // Toggle
      .addCase(toggleStaffStatus.fulfilled, (state, action) => {
        const id = action.payload;
        const staff = state.data.find((s) => s.userId === id);
        if (staff) {
          staff.status = staff.status === 'ACTIVE' ? 'BANNED' : 'ACTIVE';
        }
        if (state.currentStaff && state.currentStaff.userId === id) {
          state.currentStaff.status = state.currentStaff.status === 'ACTIVE' ? 'BANNED' : 'ACTIVE';
        }
      });
  },
});

export const { clearCurrentStaff } = staffSlice.actions;
export default staffSlice.reducer;
