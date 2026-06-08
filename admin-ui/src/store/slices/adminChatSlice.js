import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

export const fetchAllChatRooms = createAsyncThunk(
  "adminChat/fetchRooms",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/admin/chat/rooms");
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data);
    }
  }
);

export const fetchRoomMessages = createAsyncThunk(
  "adminChat/fetchMessages",
  async (roomId, { rejectWithValue }) => {
    try {
      // Đánh dấu đã đọc (non-blocking, không chặn tải tin nhắn nếu lỗi)
      try {
        await api.post(`/admin/chat/rooms/${roomId}/read`, {});
      } catch (_) { /* bỏ qua */ }

      const res = await api.get(`/chat/rooms/${roomId}/messages`);
      return { roomId, messages: res.data };
    } catch (err) {
      return rejectWithValue(err.response?.data);
    }
  }
);

const adminChatSlice = createSlice({
  name: "adminChat",
  initialState: {
    rooms: [],            // ChatRoomDTO[]
    activeRoomId: null,
    messages: [],         // ChatMessageDTO[] của phòng đang mở
    totalUnread: 0,       // Tổng số tin chưa đọc từ tất cả các phòng
    loading: false,
  },
  reducers: {
    setActiveRoom: (state, action) => {
      state.activeRoomId = action.payload;
      state.messages = [];
    },
    receiveAdminMessage: (state, action) => {
      const msg = action.payload;
      // Nếu đang xem đúng phòng → thêm tin vào
      if (state.activeRoomId === msg.roomId) {
        state.messages.push(msg);
      }
      // Cập nhật lastMessage trong danh sách phòng
      const room = state.rooms.find((r) => r.id === msg.roomId);
      if (room) {
        room.lastMessage = msg.content;
        room.lastMessageAt = msg.sentAt;
        if (msg.senderType === "CUSTOMER" && state.activeRoomId !== msg.roomId) {
          room.unreadCount = (room.unreadCount || 0) + 1;
        }
      }
    },
    upsertRoom: (state, action) => {
      const incoming = action.payload;
      const idx = state.rooms.findIndex((r) => r.id === incoming.id);
      if (idx >= 0) {
        state.rooms[idx] = { ...state.rooms[idx], ...incoming };
      } else {
        state.rooms.unshift(incoming);
      }
      // Cập nhật tổng unread
      state.totalUnread = state.rooms.reduce((sum, r) => sum + (r.unreadCount || 0), 0);
    },
    markRoomRead: (state, action) => {
      const room = state.rooms.find((r) => r.id === action.payload);
      if (room) room.unreadCount = 0;
      state.totalUnread = state.rooms.reduce((sum, r) => sum + (r.unreadCount || 0), 0);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllChatRooms.pending, (state) => { state.loading = true; })
      .addCase(fetchAllChatRooms.fulfilled, (state, action) => {
        state.loading = false;
        state.rooms = action.payload;
        state.totalUnread = action.payload.reduce((sum, r) => sum + (r.unreadCount || 0), 0);
      })
      .addCase(fetchRoomMessages.fulfilled, (state, action) => {
        state.messages = action.payload.messages;
        // Xóa unread của phòng vừa mở
        const room = state.rooms.find((r) => r.id === action.payload.roomId);
        if (room) room.unreadCount = 0;
        state.totalUnread = state.rooms.reduce((sum, r) => sum + (r.unreadCount || 0), 0);
      });
  },
});

export const { setActiveRoom, receiveAdminMessage, upsertRoom, markRoomRead } = adminChatSlice.actions;
export default adminChatSlice.reducer;
