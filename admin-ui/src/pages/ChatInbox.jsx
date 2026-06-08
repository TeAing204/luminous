import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAllChatRooms,
  fetchRoomMessages,
  setActiveRoom,
  receiveAdminMessage,
} from "../store/slices/adminChatSlice";
import { useChatAdminWebSocket } from "../hooks/useChatAdminWebSocket";
import { MdSupportAgent, MdSend, MdSearch } from "react-icons/md";
import { IoChatbubblesOutline } from "react-icons/io5";

const formatTime = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  }
  return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
};

export default function ChatInbox() {
  const dispatch = useDispatch();
  const { rooms, activeRoomId, messages, loading } = useSelector((state) => state.adminChat);
  const { sendAdminMessage } = useChatAdminWebSocket(activeRoomId);

  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [msgLoading, setMsgLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    dispatch(fetchAllChatRooms());
  }, [dispatch]);

  useEffect(() => {
    if (activeRoomId) {
      setMsgLoading(true);
      dispatch(fetchRoomMessages(activeRoomId)).finally(() => setMsgLoading(false));
    }
  }, [activeRoomId, dispatch]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || !activeRoomId) return;
    sendAdminMessage(activeRoomId, trimmed);
    // Optimistic update
    dispatch(receiveAdminMessage({
      id: Date.now(),
      roomId: activeRoomId,
      senderType: "ADMIN",
      content: trimmed,
      isRead: false,
      sentAt: new Date().toISOString(),
    }));
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const filteredRooms = rooms.filter((r) =>
    r.userName?.toLowerCase().includes(search.toLowerCase()) ||
    r.userEmail?.toLowerCase().includes(search.toLowerCase())
  );

  const activeRoom = rooms.find((r) => r.id === activeRoomId);

  return (
    <div className="flex h-[calc(100vh-120px)] rounded-2xl overflow-hidden border border-outline-variant shadow-sm bg-surface-container">
      
      {/* Sidebar: Room List */}
      <div className="w-80 flex flex-col border-r border-outline-variant bg-surface-container-low shrink-0">
        {/* Header */}
        <div className="px-4 py-4 border-b border-outline-variant">
          <h2 className="text-lg font-bold text-on-surface mb-3">Hộp thư hỗ trợ</h2>
          <div className="relative">
            <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm khách hàng..."
              className="w-full bg-surface-container rounded-xl pl-9 pr-4 py-2 text-sm text-on-surface outline-none border border-outline-variant focus:border-primary transition-colors"
            />
          </div>
        </div>

        {/* Room List */}
        <div className="flex-1 overflow-y-auto">
          {loading && (
            <div className="flex justify-center py-10">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          )}
          {!loading && filteredRooms.length === 0 && (
            <div className="text-center py-12 text-on-surface-variant">
              <IoChatbubblesOutline size={36} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm">Chưa có cuộc trò chuyện nào</p>
            </div>
          )}
          {filteredRooms.map((room) => (
            <button
              key={room.id}
              onClick={() => {
                dispatch(setActiveRoom(room.id));
              }}
              className={`w-full px-4 py-3 flex items-start gap-3 hover:bg-surface-container transition-colors border-b border-outline-variant/50 text-left ${
                activeRoomId === room.id ? "bg-primary/10 border-l-2 border-l-primary" : ""
              }`}
            >
              {/* Avatar */}
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0 overflow-hidden">
                {room.userAvatar ? (
                  <img src={room.userAvatar} alt={room.userName} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-primary font-bold text-sm">
                    {room.userName?.charAt(0)?.toUpperCase() || "?"}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-on-surface truncate">{room.userName}</span>
                  <span className="text-[10px] text-on-surface-variant shrink-0 ml-1">
                    {formatTime(room.lastMessageAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-0.5">
                  <p className="text-xs text-on-surface-variant truncate">{room.lastMessage || "Chưa có tin nhắn"}</p>
                  {room.unreadCount > 0 && (
                    <span className="ml-2 bg-primary text-on-primary text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shrink-0">
                      {room.unreadCount > 9 ? "9+" : room.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-surface-container">
        {activeRoom ? (
          <>
            {/* Chat Header */}
            <div className="px-5 py-3 border-b border-outline-variant flex items-center gap-3 bg-surface-container-low">
              <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden">
                {activeRoom.userAvatar ? (
                  <img src={activeRoom.userAvatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-primary font-bold text-sm">
                    {activeRoom.userName?.charAt(0)?.toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <p className="font-bold text-sm text-on-surface">{activeRoom.userName}</p>
                <p className="text-xs text-on-surface-variant">{activeRoom.userEmail}</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {msgLoading && (
                <div className="flex justify-center py-10">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              )}
              {!msgLoading && messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-on-surface-variant opacity-50">
                  <p className="text-sm">Chưa có tin nhắn nào</p>
                </div>
              )}
              {messages.map((msg) => {
                const isAdmin = msg.senderType === "ADMIN";
                return (
                  <div key={msg.id ?? msg.sentAt} className={`flex ${isAdmin ? "justify-end" : "justify-start"}`}>
                    {!isAdmin && (
                      <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center mr-2 shrink-0 self-end overflow-hidden">
                        {activeRoom.userAvatar ? (
                          <img src={activeRoom.userAvatar} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-primary font-bold text-[10px]">
                            {activeRoom.userName?.charAt(0)?.toUpperCase()}
                          </span>
                        )}
                      </div>
                    )}
                    <div className={`max-w-[65%] flex flex-col ${isAdmin ? "items-end" : "items-start"}`}>
                      <div
                        className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                          isAdmin
                            ? "bg-primary text-on-primary rounded-br-sm"
                            : "bg-surface-container-highest text-on-surface rounded-bl-sm border border-outline-variant"
                        }`}
                      >
                        {msg.content}
                      </div>
                      <span className="text-[10px] text-on-surface-variant mt-1 px-1">
                        {formatTime(msg.sentAt)}
                      </span>
                    </div>
                    {isAdmin && (
                      <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center ml-2 shrink-0 self-end">
                        <MdSupportAgent size={14} className="text-on-primary" />
                      </div>
                    )}
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="px-4 py-3 border-t border-outline-variant bg-surface-container-low">
              <div className="flex items-end gap-2 bg-surface-container rounded-xl px-4 py-2 border border-outline-variant focus-within:border-primary transition-colors">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={1}
                  placeholder="Nhập phản hồi cho khách hàng..."
                  className="flex-1 resize-none bg-transparent text-sm text-on-surface outline-none max-h-24 placeholder-on-surface-variant"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim()}
                  className="p-2 bg-primary text-on-primary rounded-lg disabled:opacity-40 hover:scale-105 active:scale-95 transition-all"
                >
                  <MdSend size={18} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-on-surface-variant">
            <IoChatbubblesOutline size={56} className="mb-4 opacity-30" />
            <p className="font-semibold text-lg">Chọn một cuộc trò chuyện</p>
            <p className="text-sm mt-1 opacity-70">để bắt đầu hỗ trợ khách hàng</p>
          </div>
        )}
      </div>
    </div>
  );
}
