import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

export const searchByImage = createAsyncThunk(
  "imageSearch/searchByImage",
  async ({ imageFile, topK = 8 }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append("image", imageFile);
      formData.append("topK", topK);

      const response = await axios.post(
        `${API_BASE_URL}/public/products/search-by-image`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          timeout: 60000, // 60s — Gemini Vision cần thời gian
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Không thể tìm kiếm bằng ảnh. Vui lòng thử lại!"
      );
    }
  }
);

// ── Semantic Text Search qua AI Embedding ──────────────────────────────────
export const searchByText = createAsyncThunk(
  "imageSearch/searchByText",
  async ({ query, topK = 8 }, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/public/products/semantic-search`,
        {
          params: { q: query, topK },
          timeout: 30000, // 30s
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Không thể tìm kiếm thông minh. Vui lòng thử lại!"
      );
    }
  }
);

const imageSearchSlice = createSlice({
  name: "imageSearch",
  initialState: {
    // Image search
    results: [],
    aiDescription: "",
    totalResults: 0,
    uploadedImageUrl: null,
    loading: false,
    error: null,
    // Semantic text search
    semanticResults: [],
    semanticQuery: "",
    semanticTotal: 0,
    semanticLoading: false,
    semanticError: null,
  },
  reducers: {
    setUploadedImage: (state, action) => {
      state.uploadedImageUrl = action.payload;
    },
    clearImageSearch: (state) => {
      state.results = [];
      state.aiDescription = "";
      state.totalResults = 0;
      state.uploadedImageUrl = null;
      state.loading = false;
      state.error = null;
    },
    clearSemanticSearch: (state) => {
      state.semanticResults = [];
      state.semanticQuery = "";
      state.semanticTotal = 0;
      state.semanticLoading = false;
      state.semanticError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ── Image Search ──
      .addCase(searchByImage.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.results = [];
        state.aiDescription = "";
        state.totalResults = 0;
      })
      .addCase(searchByImage.fulfilled, (state, action) => {
        state.loading = false;
        state.results = action.payload.results || [];
        state.aiDescription = action.payload.aiDescription || "";
        state.totalResults = action.payload.totalResults || 0;
      })
      .addCase(searchByImage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // ── Semantic Text Search ──
      .addCase(searchByText.pending, (state) => {
        state.semanticLoading = true;
        state.semanticError = null;
        state.semanticResults = [];
        state.semanticTotal = 0;
      })
      .addCase(searchByText.fulfilled, (state, action) => {
        state.semanticLoading = false;
        state.semanticResults = action.payload.results || [];
        state.semanticQuery = action.payload.query || "";
        state.semanticTotal = action.payload.totalResults || 0;
      })
      .addCase(searchByText.rejected, (state, action) => {
        state.semanticLoading = false;
        state.semanticError = action.payload;
      });
  },
});

export const { setUploadedImage, clearImageSearch, clearSemanticSearch } = imageSearchSlice.actions;
export default imageSearchSlice.reducer;
