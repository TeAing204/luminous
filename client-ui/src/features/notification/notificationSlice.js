import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

// Thunk để fetch list notification (10 thông báo mới nhất)
export const fetchNotifications = createAsyncThunk("notification/fetchNotifications", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get("/notifications?page=0&size=10");
    return response.data; // PagedResponse
  } catch (err) {
    return rejectWithValue(err.response?.data || "Lỗi tải thông báo");
  }
});

// Thunk để đếm số thông báo chưa đọc
export const fetchUnreadCount = createAsyncThunk("notification/fetchUnreadCount", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get("/notifications/unread/count");
    return response.data.count;
  } catch (err) {
    return rejectWithValue(err.response?.data || "Lỗi tải số đếm thông báo");
  }
});

// Thunk đánh dấu đã đọc 1 thông báo
export const markNotificationAsRead = createAsyncThunk("notification/markAsRead", async (id, { rejectWithValue }) => {
  try {
    await api.put(`/notifications/${id}/read`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data || "Lỗi cập nhật thông báo");
  }
});

// Thunk đánh dấu đã đọc TẤT CẢ
export const markAllNotificationsAsRead = createAsyncThunk("notification/markAllAsRead", async (_, { rejectWithValue }) => {
  try {
    await api.put(`/notifications/read-all`);
    return null;
  } catch (err) {
    return rejectWithValue(err.response?.data || "Lỗi cập nhật thông báo");
  }
});

const initialState = {
  items: [],
  unreadCount: 0,
  status: "idle",
  error: null,
};

const notificationSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {
    resetNotifications: (state) => {
      state.items = [];
      state.unreadCount = 0;
      state.status = "idle";
      state.error = null;
    },
    addRealtimeNotification: (state, action) => {
      const newNotification = action.payload;
      // Đẩy lên đầu danh sách
      state.items.unshift(newNotification);
      // Tăng đếm chưa đọc
      state.unreadCount += 1;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Notifications
      .addCase(fetchNotifications.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Lấy danh sách content từ PagedResponse
        state.items = action.payload.content || [];
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      
      // Fetch Unread Count
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload;
      })

      // Mark As Read
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        const id = action.payload;
        const notification = state.items.find(n => n.id === id);
        if (notification && !notification.isRead) {
          notification.isRead = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })

      // Mark All As Read
      .addCase(markAllNotificationsAsRead.fulfilled, (state) => {
        state.items.forEach(n => { n.isRead = true; });
        state.unreadCount = 0;
      });
  },
});

export const { resetNotifications, addRealtimeNotification } = notificationSlice.actions;
export default notificationSlice.reducer;
