import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { addRealtimeReview } from '../store/slices/reviewSlice';
import toast from 'react-hot-toast';

export const useReviewWebSocket = () => {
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
        console.log('Connected to WebSocket for Reviews');
        client.subscribe('/topic/admin/reviews', (message) => {
          if (message.body) {
            const newReview = JSON.parse(message.body);
            dispatch(addRealtimeReview(newReview));
            toast.success(`Có đánh giá mới từ ${newReview.userName || 'khách hàng'}!`);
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
