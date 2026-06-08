import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import { useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { useReviewWebSocket } from '../hooks/useReviewWebSocket';
import { useOrderWebSocket } from '../hooks/useOrderWebSocket';

export default function DashboardLayout() {
  const { darkMode } = useSelector(state => state.ui);
  
  // Khởi tạo WebSocket lắng nghe đánh giá real-time
  useReviewWebSocket();
  // Khởi tạo WebSocket lắng nghe đơn hàng real-time
  useOrderWebSocket();
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <div className={`flex min-h-screen font-body bg-surface text-on-surface selection:bg-primary/30 antialiased ${darkMode ? 'dark' : ''}`}>
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 bg-surface">
        <Topbar />
        
        {/* Main Content Area */}
        <div className="p-4 md:p-8 overflow-x-hidden">
          <Outlet />
        </div>
      </main>

      {/* React Hot Toast Global Container */}
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1d2636',
            color: '#e5ebfc',
            borderRadius: '16px',
          }
        }}
      />
    </div>
  );
}
