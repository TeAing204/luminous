import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchProfile = createAsyncThunk('profile/fetch', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/profile');
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Có lỗi khi lấy thông tin cá nhân');
  }
});

export const updateProfile = createAsyncThunk('profile/update', async (data, { rejectWithValue }) => {
  try {
    const response = await api.put('/profile', data);
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Có lỗi khi cập nhật thông tin');
  }
});

export const changePassword = createAsyncThunk('profile/changePassword', async (data, { rejectWithValue }) => {
  try {
    const response = await api.put('/profile/password', data);
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Có lỗi khi đổi mật khẩu');
  }
});

const profileSlice = createSlice({
  name: 'profile',
  initialState: {
    data: null,
    loading: false,
    error: null,
    updateSuccess: false,
    passwordSuccess: false
  },
  reducers: {
    resetProfileState(state) {
      state.updateSuccess = false;
      state.passwordSuccess = false;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    // Fetch
    builder.addCase(fetchProfile.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(fetchProfile.fulfilled, (state, action) => {
      state.loading = false;
      state.data = action.payload;
    })
    .addCase(fetchProfile.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // Update
    builder.addCase(updateProfile.pending, (state) => {
      state.loading = true;
      state.error = null;
      state.updateSuccess = false;
    })
    .addCase(updateProfile.fulfilled, (state, action) => {
      state.loading = false;
      state.data = action.payload;
      state.updateSuccess = true;
    })
    .addCase(updateProfile.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.updateSuccess = false;
    });

    // Password
    builder.addCase(changePassword.pending, (state) => {
      state.loading = true;
      state.error = null;
      state.passwordSuccess = false;
    })
    .addCase(changePassword.fulfilled, (state) => {
      state.loading = false;
      state.passwordSuccess = true;
    })
    .addCase(changePassword.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.passwordSuccess = false;
    });
  }
});

export const { resetProfileState } = profileSlice.actions;
export default profileSlice.reducer;
