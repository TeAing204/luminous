import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

export const fetchActiveBanners = createAsyncThunk("banner/fetchActive", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get("/banners");
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data || "Lỗi tải banners");
  }
});

const initialState = {
  items: [],
  status: "idle",
  error: null,
};

const bannerSlice = createSlice({
  name: "banner",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchActiveBanners.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchActiveBanners.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchActiveBanners.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export default bannerSlice.reducer;
