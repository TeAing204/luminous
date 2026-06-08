import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { addRealtimeOrder } from '../store/slices/orderSlice';
import toast from 'react-hot-toast';

export const useOrderWebSocket = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    // Base URL từ biến môi trường hoặc proxy
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
    
    const client = new Client({
      // Vì đang dùng SockJS làm fallback, ta gán webSocketFactory
      webSocketFactory: () => new SockJS(`${baseUrl}/ws`),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        console.log('Connected to WebSocket for Orders');
        client.subscribe('/topic/admin/orders', (message) => {
          if (message.body) {
            const newOrder = JSON.parse(message.body);
            dispatch(addRealtimeOrder(newOrder));
            const customerName = newOrder.user?.fullName || newOrder.shipping?.address?.fullName || 'Khách vãng lai';
            toast.success(`Có đơn hàng mới từ ${customerName}!`, {
              duration: 5000,
              icon: '🛍️'
            });
          }
        });
      },
      onStompError: (frame) => {
        console.error('Broker reported error: ' + frame.headers['message']);
        console.error('Additional details: ' + frame.body);
      },
    });

    client.activate();

    return () => {
      if (client.active) {
        client.deactivate();
      }
    };
  }, [dispatch]);
};
