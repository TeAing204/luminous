import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Fetch paginated products from the backend public API
export const fetchPublicProducts = createAsyncThunk(
  "products/fetchPublicProducts",
  async (params = {}, { rejectWithValue }) => {
    try {
      const { 
        pageNumber = 1, 
        pageSize = 8, 
        sortBy = 'createdAt', 
        sortDir = 'desc', 
        keyword, 
        categoryId, 
        brandId, 
        status,
        minPrice,
        maxPrice
      } = params;
      
      const queryParams = new URLSearchParams({
         pageNumber: Math.max(0, pageNumber - 1), // Backend is 0-indexed
         pageSize,
         sortBy,
         sortDir
      });

      if (keyword) queryParams.append("keyword", keyword);
      if (categoryId) queryParams.append("categoryId", categoryId);
      if (brandId) queryParams.append("brandId", brandId);
      if (status) queryParams.append("status", status);
      if (minPrice) queryParams.append("minPrice", minPrice);
      if (maxPrice) queryParams.append("maxPrice", maxPrice);

      const response = await axios.get(`http://localhost:8080/api/public/products?${queryParams.toString()}`);
      return response.data; // Expected format: PagedResponse<ProductDTO>
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to fetch products");
    }
  }
);

export const fetchProductById = createAsyncThunk(
  "products/fetchProductById",
  async (productId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`http://localhost:8080/api/public/products/${productId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to fetch product detail");
    }
  }
);

export const fetchFeaturedProducts = createAsyncThunk(
  "products/fetchFeaturedProducts",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get("http://localhost:8080/api/public/products/featured");
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to fetch featured products");
    }
  }
);

export const fetchBestSellers = createAsyncThunk(
  "products/fetchBestSellers",
  async (limit = 4, { rejectWithValue }) => {
    try {
      const response = await axios.get(`http://localhost:8080/api/public/products/best-sellers?limit=${limit}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to fetch best sellers");
    }
  }
);

const productSlice = createSlice({
  name: "products",
  initialState: {
    items: [],
    loading: false,
    error: null,
    pagination: {
      pageNumber: 0,
      pageSize: 8,
      totalElements: 0,
      totalPages: 0,
      lastPage: false
    },
    selectedProduct: null,
    featuredProducts: [],
    featuredLoading: false,
    bestSellers: [],
    bestSellersLoading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPublicProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPublicProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.content || [];
        state.pagination = {
          pageNumber: action.payload.pageNumber || 0,
          pageSize: action.payload.pageSize || 8,
          totalElements: action.payload.totalElements || 0,
          totalPages: action.payload.totalPages || 0,
          lastPage: action.payload.lastPage || false
        };
      })
      .addCase(fetchPublicProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.items = []; // fallback to empty array on failure
      })
      .addCase(fetchProductById.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.selectedProduct = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedProduct = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Featured Products
      .addCase(fetchFeaturedProducts.pending, (state) => {
        state.featuredLoading = true;
      })
      .addCase(fetchFeaturedProducts.fulfilled, (state, action) => {
        state.featuredLoading = false;
        state.featuredProducts = action.payload || [];
      })
      .addCase(fetchFeaturedProducts.rejected, (state) => {
        state.featuredLoading = false;
        state.featuredProducts = [];
      })
      // Best Sellers
      .addCase(fetchBestSellers.pending, (state) => {
        state.bestSellersLoading = true;
      })
      .addCase(fetchBestSellers.fulfilled, (state, action) => {
        state.bestSellersLoading = false;
        state.bestSellers = action.payload || [];
      })
      .addCase(fetchBestSellers.rejected, (state) => {
        state.bestSellersLoading = false;
        state.bestSellers = [];
      });
  },
});

export default productSlice.reducer;
