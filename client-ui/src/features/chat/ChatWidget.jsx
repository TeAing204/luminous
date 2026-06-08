import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  toggleWidget,
  closeWidget,
  getOrCreateRoom,
  fetchChatHistory,
} from "./chatSlice";
import { useChatWebSocket } from "../../hooks/useChatWebSocket";
import { IoChatbubblesOutline, IoClose, IoSend } from "react-icons/io5";
import { MdSupportAgent } from "react-icons/md";

const ChatWidget = () => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { room, messages, isOpen, unreadCount, loading } = useSelector((state) => state.chat);
  const { sendMessage } = useChatWebSocket();

  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  // Tạo/lấy phòng chat khi user đã đăng nhập
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(getOrCreateRoom());
    }
  }, [isAuthenticated, dispatch]);

  // Tải lịch sử khi mở widget và đã có phòng
  useEffect(() => {
    if (isOpen && room?.id) {
      dispatch(fetchChatHistory(room.id));
    }
  }, [isOpen, room?.id, dispatch]);

  // Auto scroll xuống cuối
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  if (!isAuthenticated) return null;

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || !room) return;
    sendMessage(trimmed); // senderType do server tự xác định
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* Chat Window */}
      {isOpen && (
        <div
          className="w-[360px] h-[480px] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden"
          style={{ animation: "slideUpFade 0.25s ease" }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-4 py-3 text-white"
            style={{ background: "var(--main-color)" }}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                <MdSupportAgent size={20} />
              </div>
              <div>
                <p className="font-bold text-sm">Hỗ trợ khách hàng</p>
                <p className="text-xs opacity-80">Thường phản hồi trong vài phút</p>
              </div>
            </div>
            <button
              onClick={() => dispatch(closeWidget())}
              className="p-1 rounded-full hover:bg-white/20 transition-colors"
            >
              <IoClose size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-gray-50">
            {loading && messages.length === 0 && (
              <div className="flex justify-center py-8">
                <div className="w-6 h-6 border-2 border-gray-300 border-t-transparent rounded-full animate-spin" />
              </div>
            )}

            {!loading && messages.length === 0 && (
              <div className="text-center text-gray-400 py-8">
                <MdSupportAgent size={40} className="mx-auto mb-2 opacity-40" />
                <p className="text-sm">Xin chào! Chúng tôi có thể giúp gì cho bạn?</p>
              </div>
            )}

            {messages.map((msg) => {
              const isCustomer = msg.senderType === "CUSTOMER";
              return (
                <div
                  key={msg.id ?? msg.sentAt}
                  className={`flex ${isCustomer ? "justify-end" : "justify-start"}`}
                >
                  {!isCustomer && (
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-white mr-2 shrink-0 self-end"
                      style={{ background: "var(--main-color)" }}
                    >
                      <MdSupportAgent size={14} />
                    </div>
                  )}
                  <div className={`max-w-[75%] flex flex-col ${isCustomer ? "items-end" : "items-start"}`}>
                    <div
                      className={`px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                        isCustomer
                          ? "text-white rounded-br-sm"
                          : "bg-white text-gray-800 rounded-bl-sm shadow-sm border border-gray-100"
                      }`}
                      style={isCustomer ? { background: "var(--main-color)" } : {}}
                    >
                      {msg.content}
                    </div>
                    <span className="text-[10px] text-gray-400 mt-0.5 px-1">
                      {formatTime(msg.sentAt)}
                    </span>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="px-3 py-3 bg-white border-t border-gray-100">
            <div className="flex items-end gap-2 bg-gray-50 rounded-xl px-3 py-2 border border-gray-200 focus-within:border-gray-300 transition-colors">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Nhập tin nhắn..."
                rows={1}
                className="flex-1 resize-none bg-transparent text-sm text-gray-800 outline-none max-h-24 placeholder-gray-400"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim()}
                className="p-2 rounded-lg text-white disabled:opacity-40 transition-all hover:scale-105 active:scale-95"
                style={{ background: "var(--main-color)" }}
              >
                <IoSend size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Button */}
      <button
        onClick={() => dispatch(toggleWidget())}
        className="relative w-14 h-14 rounded-full text-white shadow-2xl hover:scale-110 active:scale-95 transition-all duration-200 flex items-center justify-center"
        style={{ background: "var(--main-color)" }}
        title="Hỗ trợ khách hàng"
      >
        {isOpen ? <IoClose size={24} /> : <IoChatbubblesOutline size={24} />}
        {!isOpen && unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-[10px] font-bold flex items-center justify-center border-2 border-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>
    </div>
  );
};

export default ChatWidget;
