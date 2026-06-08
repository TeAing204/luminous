import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

// ── Async Thunks ───────────────────────────────────────────────

export const getOrCreateRoom = createAsyncThunk(
  "chat/getOrCreateRoom",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.post("/chat/rooms", {});
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Lỗi tạo phòng chat");
    }
  }
);

export const fetchChatHistory = createAsyncThunk(
  "chat/fetchHistory",
  async (roomId, { rejectWithValue }) => {
    try {
      const res = await api.get(`/chat/rooms/${roomId}/messages`);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Lỗi tải lịch sử chat");
    }
  }
);

// ── Slice ──────────────────────────────────────────────────────

const chatSlice = createSlice({
  name: "chat",
  initialState: {
    room: null,          // { id, userId, status, ... }
    messages: [],        // ChatMessageDTO[]
    isOpen: false,       // Widget mở hay đóng
    unreadCount: 0,      // Số tin chưa đọc từ Admin
    loading: false,
    error: null,
  },
  reducers: {
    toggleWidget: (state) => {
      state.isOpen = !state.isOpen;
      if (state.isOpen) state.unreadCount = 0; // Reset khi mở
    },
    closeWidget: (state) => {
      state.isOpen = false;
    },
    receiveMessage: (state, action) => {
      state.messages.push(action.payload);
      // Nếu widget đang đóng và tin từ Admin → tăng badge
      if (!state.isOpen && action.payload.senderType === "ADMIN") {
        state.unreadCount += 1;
      }
    },
    clearChat: (state) => {
      state.room = null;
      state.messages = [];
      state.isOpen = false;
      state.unreadCount = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getOrCreateRoom.pending, (state) => { state.loading = true; })
      .addCase(getOrCreateRoom.fulfilled, (state, action) => {
        state.loading = false;
        state.room = action.payload;
      })
      .addCase(getOrCreateRoom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchChatHistory.fulfilled, (state, action) => {
        state.messages = action.payload;
      });
  },
});

export const { toggleWidget, closeWidget, receiveMessage, clearChat } = chatSlice.actions;
export default chatSlice.reducer;
