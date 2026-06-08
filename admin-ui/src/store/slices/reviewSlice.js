import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../api/axios';

// Fetch all reviews for admin
export const fetchReviews = createAsyncThunk(
  'reviews/fetchReviews',
  async ({ status, page = 0, size = 20 }, { rejectWithValue }) => {
    try {
      let url = `/admin/reviews?page=${page}&size=${size}`;
      if (status && status !== 'ALL') {
        url += `&status=${status}`;
      }
      const response = await axiosInstance.get(url);
      return response.data; // PagedResponse
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Lỗi khi tải danh sách đánh giá');
    }
  }
);

// Update review status
export const updateReviewStatus = createAsyncThunk(
  'reviews/updateStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.put(`/admin/reviews/${id}/status?status=${status}`);
      return response.data; // AdminReviewDTO
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Lỗi khi cập nhật trạng thái');
    }
  }
);

// Reply to a review
export const replyToReview = createAsyncThunk(
  'reviews/reply',
  async ({ id, reply }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.put(`/admin/reviews/${id}/reply`, reply, {
        headers: {
          'Content-Type': 'text/plain'
        }
      });
      return response.data; // AdminReviewDTO
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Lỗi khi gửi câu trả lời');
    }
  }
);

const initialState = {
  reviews: [],
  pageInfo: {
    number: 0,
    size: 20,
    totalElements: 0,
    totalPages: 0,
    last: true,
  },
  loading: false,
  error: null,
  currentStatusFilter: 'ALL',
};

const reviewSlice = createSlice({
  name: 'reviews',
  initialState,
  reducers: {
    setCurrentStatusFilter(state, action) {
      state.currentStatusFilter = action.payload;
    },
    // WebSocket real-time action
    addRealtimeReview(state, action) {
      const newReview = action.payload;
      // Nếu filter hiện tại là ALL hoặc khớp với status của newReview thì mới thêm vào danh sách hiển thị
      if (state.currentStatusFilter === 'ALL' || state.currentStatusFilter === newReview.status) {
        // Tránh trùng lặp nếu admin đang tương tác
        const exists = state.reviews.find(r => r.reviewId === newReview.reviewId);
        if (!exists) {
          state.reviews.unshift(newReview);
        } else {
            // Update existing
            state.reviews = state.reviews.map(r => r.reviewId === newReview.reviewId ? newReview : r);
        }
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // fetchReviews
      .addCase(fetchReviews.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReviews.fulfilled, (state, action) => {
        state.loading = false;
        state.reviews = action.payload.content;
        state.pageInfo = {
          number: action.payload.pageNumber,
          size: action.payload.pageSize,
          totalElements: action.payload.totalElements,
          totalPages: action.payload.totalPages,
          last: action.payload.last,
        };
      })
      .addCase(fetchReviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // updateReviewStatus
      .addCase(updateReviewStatus.fulfilled, (state, action) => {
        const updatedReview = action.payload;
        if (state.currentStatusFilter !== 'ALL' && state.currentStatusFilter !== updatedReview.status) {
            // Xóa khỏi danh sách nếu đang filter status khác
            state.reviews = state.reviews.filter(r => r.reviewId !== updatedReview.reviewId);
        } else {
            // Cập nhật trong danh sách
            state.reviews = state.reviews.map(r => 
                r.reviewId === updatedReview.reviewId ? updatedReview : r
            );
        }
      })
      // replyToReview
      .addCase(replyToReview.fulfilled, (state, action) => {
        const updatedReview = action.payload;
        state.reviews = state.reviews.map(r => 
            r.reviewId === updatedReview.reviewId ? updatedReview : r
        );
      });
  },
});

export const { setCurrentStatusFilter, addRealtimeReview } = reviewSlice.actions;
export default reviewSlice.reducer;
