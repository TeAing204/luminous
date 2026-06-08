import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

export const fetchAllBanners = createAsyncThunk("banner/fetchAll", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get("/banners/all");
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data || "Lỗi tải banners");
  }
});

export const createBanner = createAsyncThunk("banner/create", async (data, { rejectWithValue }) => {
  try {
    const response = await api.post("/banners", data);
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data || "Lỗi tạo banner");
  }
});

export const updateBanner = createAsyncThunk("banner/update", async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await api.put(`/banners/${id}`, data);
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data || "Lỗi cập nhật banner");
  }
});

export const deleteBanner = createAsyncThunk("banner/delete", async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/banners/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data || "Lỗi xóa banner");
  }
});

export const toggleBannerActive = createAsyncThunk("banner/toggle", async (id, { rejectWithValue }) => {
  try {
    const response = await api.put(`/banners/${id}/toggle`);
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data || "Lỗi bật/tắt banner");
  }
});

const initialState = {
  banners: [],
  status: "idle",
  error: null,
};

const bannerSlice = createSlice({
  name: "banner",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllBanners.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchAllBanners.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.banners = action.payload;
      })
      .addCase(fetchAllBanners.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      
      .addCase(createBanner.fulfilled, (state, action) => {
        state.banners.push(action.payload);
        state.banners.sort((a, b) => a.displayOrder - b.displayOrder);
      })
      
      .addCase(updateBanner.fulfilled, (state, action) => {
        const index = state.banners.findIndex(b => b.id === action.payload.id);
        if (index !== -1) {
          state.banners[index] = action.payload;
          state.banners.sort((a, b) => a.displayOrder - b.displayOrder);
        }
      })
      
      .addCase(deleteBanner.fulfilled, (state, action) => {
        state.banners = state.banners.filter(b => b.id !== action.payload);
      })
      
      .addCase(toggleBannerActive.fulfilled, (state, action) => {
        const index = state.banners.findIndex(b => b.id === action.payload.id);
        if (index !== -1) {
          state.banners[index] = action.payload;
        }
      });
  },
});

export default bannerSlice.reducer;
