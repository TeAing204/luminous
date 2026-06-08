import { useEffect, useRef, useCallback } from "react";
import { useDispatch } from "react-redux";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { upsertRoom, receiveAdminMessage } from "../store/slices/adminChatSlice";
import toast from "react-hot-toast";

const RAW_BASE = (import.meta.env.VITE_API_URL || "http://localhost:8080")
  .replace(/\/api$/, "");
const WS_URL = `${RAW_BASE}/api/ws`;

export const useChatAdminWebSocket = (activeRoomId) => {
  const dispatch = useDispatch();
  const clientRef = useRef(null);
  const roomSubRef = useRef(null);
  const activeRoomIdRef = useRef(activeRoomId);

  // Luôn cập nhật ref mới nhất để closure trong onConnect đọc được giá trị hiện tại
  useEffect(() => {
    activeRoomIdRef.current = activeRoomId;
  }, [activeRoomId]);

  // Helper subscribe phòng — dùng useCallback để dependency array chuẩn xác
  const subscribeToRoom = useCallback(
    (client, roomId) => {
      if (roomSubRef.current) {
        roomSubRef.current.unsubscribe();
        roomSubRef.current = null;
      }
      roomSubRef.current = client.subscribe(
        `/topic/chat/${roomId}`,
        (message) => {
          if (message.body) {
            dispatch(receiveAdminMessage(JSON.parse(message.body)));
          }
        }
      );
    },
    [dispatch]
  );

  // Khởi tạo WebSocket connection một lần duy nhất
  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        console.log("[AdminChat] WebSocket connected");

        // Subscribe nhận thông báo phòng mới từ khách
        client.subscribe("/topic/admin/chat/new", (message) => {
          if (message.body) {
            const roomDTO = JSON.parse(message.body);
            dispatch(upsertRoom(roomDTO));
            toast(`💬 ${roomDTO.userName}: ${roomDTO.lastMessage?.slice(0, 40) || "Tin nhắn mới"}`, {
              duration: 5000,
              position: "top-right",
            });
          }
        });

        // Nếu đang mở một phòng, subscribe luôn khi reconnect
        if (activeRoomIdRef.current) {
          subscribeToRoom(client, activeRoomIdRef.current);
        }
      },
      onStompError: (frame) => {
        console.error("[AdminChat] STOMP error:", frame.headers["message"]);
      },
    });

    client.activate();
    clientRef.current = client;

    return () => {
      if (clientRef.current?.active) {
        clientRef.current.deactivate();
      }
    };
  }, [dispatch, subscribeToRoom]);

  // Khi activeRoomId thay đổi → đổi subscription
  useEffect(() => {
    if (!clientRef.current?.active) return;
    if (!activeRoomId) {
      // Không còn phòng nào → hủy sub
      if (roomSubRef.current) {
        roomSubRef.current.unsubscribe();
        roomSubRef.current = null;
      }
      return;
    }
    subscribeToRoom(clientRef.current, activeRoomId);

    return () => {
      if (roomSubRef.current) {
        roomSubRef.current.unsubscribe();
        roomSubRef.current = null;
      }
    };
  }, [activeRoomId, subscribeToRoom]);

  const sendAdminMessage = (roomId, content) => {
    if (!clientRef.current?.active) return;
    clientRef.current.publish({
      destination: "/app/chat.send",
      body: JSON.stringify({ roomId, content }),
      // senderType KHÔNG gửi lên — server tự xác định từ authentication
    });
  };

  return { sendAdminMessage };
};
