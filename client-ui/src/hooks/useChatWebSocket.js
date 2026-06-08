import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { receiveMessage } from "../features/chat/chatSlice";

// SockJS endpoint nằm ở /api/ws (không phải /api/api/ws)
// VITE_API_URL có thể là http://localhost:8080/api → cần bỏ /api rồi gắn /api/ws
const RAW_BASE = (import.meta.env.VITE_API_URL || "http://localhost:8080")
  .replace(/\/api$/, ""); // bỏ phần /api cuối nếu có
const WS_URL = `${RAW_BASE}/api/ws`;

export const useChatWebSocket = () => {
  const dispatch = useDispatch();
  const { room } = useSelector((state) => state.chat);
  const clientRef = useRef(null);

  useEffect(() => {
    if (!room?.id) return;

    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      reconnectDelay: 5000,
      onConnect: () => {
        console.log(`[Chat] Connected — subscribing to room ${room.id}`);
        client.subscribe(`/topic/chat/${room.id}`, (message) => {
          if (message.body) {
            const msg = JSON.parse(message.body);
            dispatch(receiveMessage(msg));
          }
        });
      },
      onStompError: (frame) => {
        console.error("[Chat] STOMP error:", frame.headers["message"]);
      },
    });

    client.activate();
    clientRef.current = client;

    return () => {
      if (clientRef.current?.active) {
        clientRef.current.deactivate();
      }
    };
  }, [room?.id, dispatch]);

  /** Gửi tin nhắn qua WebSocket — senderType do server tự xác định từ Principal */
  const sendMessage = (content) => {
    if (!clientRef.current?.active || !room?.id) return;
    clientRef.current.publish({
      destination: "/app/chat.send",
      body: JSON.stringify({ roomId: room.id, content }),
    });
  };

  return { sendMessage };
};
