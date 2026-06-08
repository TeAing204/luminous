import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { addRealtimeNotification } from "../features/notification/notificationSlice";
import toast from "react-hot-toast";

const RAW_BASE = (import.meta.env.VITE_API_URL || "http://localhost:8080").replace(/\/api$/, "");
const WS_URL = `${RAW_BASE}/api/ws`;

export const useOrderNotificationWebSocket = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const clientRef = useRef(null);

  useEffect(() => {
    // Chỉ connect khi user đã login và có userId
    if (!user?.userId) return;

    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      reconnectDelay: 5000,
      onConnect: () => {
        console.log(`[NotificationWS] Connected — subscribing to user ${user.userId}`);
        
        // Lắng nghe notification mới cho user hiện tại
        client.subscribe(`/topic/user/${user.userId}/notifications`, (message) => {
          if (message.body) {
            const notifDTO = JSON.parse(message.body);
            
            // Dispatch vào Redux store để update badge và list
            dispatch(addRealtimeNotification(notifDTO));
            
            // Hiện toast thông báo ngay lập tức
            toast.success(`🔔 ${notifDTO.title}\n${notifDTO.content}`, {
              duration: 5000,
              position: "top-right",
              style: {
                minWidth: '300px',
              },
            });
          }
        });
      },
      onStompError: (frame) => {
        console.error("[NotificationWS] STOMP error:", frame.headers["message"]);
      },
    });

    client.activate();
    clientRef.current = client;

    return () => {
      if (clientRef.current?.active) {
        clientRef.current.deactivate();
      }
    };
  }, [user?.userId, dispatch]);
};
