import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

export const fetchRelatedProducts = createAsyncThunk(
  "relatedProducts/fetch",
  async ({ productId, topK = 6 }, { rejectWithValue }) => {
    try {
      const res = await axios.get(
        `${API_BASE_URL}/public/products/${productId}/related`,
        { params: { topK } }
      );
      return { productId, items: res.data };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Không thể tải sản phẩm tương tự");
    }
  }
);

const relatedProductsSlice = createSlice({
  name: "relatedProducts",
  initialState: {
    items: [],
    forProductId: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearRelated: (state) => {
      state.items = [];
      state.forProductId = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRelatedProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.items = [];
      })
      .addCase(fetchRelatedProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.forProductId = action.payload.productId;
      })
      .addCase(fetchRelatedProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearRelated } = relatedProductsSlice.actions;
export default relatedProductsSlice.reducer;
