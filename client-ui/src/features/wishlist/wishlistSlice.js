import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

export const fetchWishlist = createAsyncThunk("wishlist/fetchWishlist", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get("/wishlist");
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data || "Lỗi tải danh sách yêu thích");
  }
});

export const addToWishlist = createAsyncThunk("wishlist/addToWishlist", async (productId, { rejectWithValue }) => {
  try {
    const response = await api.post(`/wishlist/${productId}`);
    // Trả về productId để cập nhật state local
    return { productId, message: response.data.message };
  } catch (err) {
    return rejectWithValue(err.response?.data || "Lỗi thêm vào yêu thích");
  }
});

export const removeFromWishlist = createAsyncThunk("wishlist/removeFromWishlist", async (productId, { rejectWithValue }) => {
  try {
    await api.delete(`/wishlist/${productId}`);
    return productId;
  } catch (err) {
    return rejectWithValue(err.response?.data || "Lỗi xóa khỏi yêu thích");
  }
});

export const clearWishlist = createAsyncThunk("wishlist/clearWishlist", async (_, { rejectWithValue }) => {
  try {
    await api.delete("/wishlist/clear");
    return null;
  } catch (err) {
    return rejectWithValue(err.response?.data || "Lỗi xóa danh sách yêu thích");
  }
});

const initialState = {
  items: [],
  status: "idle",
  error: null,
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    // Để clear state khi đăng xuất
    resetWishlist: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(addToWishlist.fulfilled, (state, action) => {
        // Chúng ta không có đủ data để push full item vào list, 
        // thông thường sẽ gọi lại fetchWishlist từ component hoặc tự fetch lại sau khi add thành công.
        // Nhưng tạm thời just mark it as succeeded
        state.status = "succeeded";
      })
      .addCase(removeFromWishlist.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.productId !== action.payload);
      })
      .addCase(clearWishlist.fulfilled, (state) => {
        state.items = [];
      });
  },
});

export const { resetWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
