import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Customers from './pages/Customers';
import CustomerDetail from './pages/CustomerDetail';
import Analytics from './pages/Analytics';
import Coupons from './pages/Coupons';
import FormProduct from './pages/FormProduct';
import Settings from './pages/Settings';
import StoreSetting from './pages/StoreSetting';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyOtp from './pages/VerifyOtp';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ForceResetPassword from './pages/ForceResetPassword';
import PagePlaceholder from './components/PagePlaceholder';
import ProductDetail from './pages/ProductDetail';
import Categories from './pages/Categories';
import Brands from './pages/Brands';
import Profile from './pages/Profile';
import Banners from './pages/Banners';
import Suppliers from './pages/Suppliers';
import PurchaseOrders from './pages/PurchaseOrders';
import AuditLogs from './pages/AuditLogs';
import InventoryLogs from './pages/InventoryLogs';
import Staff from './pages/Staff';
import StaffDetail from './pages/StaffDetail';
import Roles from './pages/Roles';
import Reviews from './pages/Reviews';
import ChatInbox from './pages/ChatInbox';
import ProtectedRoute from './components/ProtectedRoute';
import { Toaster } from 'react-hot-toast';
import { useChatAdminWebSocket } from './hooks/useChatAdminWebSocket';

function App() {
  useChatAdminWebSocket(null); // Chỉ lắng nghe thông báo toast toàn cục, không subscribe phòng nào

  // Global click ripple effect cho tất cả thẻ button
  React.useEffect(() => {
    const createRipple = (event) => {
      const button = event.target.closest("button");
      if (!button) return;

      const circle = document.createElement("span");
      const diameter = Math.max(button.clientWidth, button.clientHeight);
      const radius = diameter / 2;

      const rect = button.getBoundingClientRect();
      circle.style.width = circle.style.height = `${diameter}px`;
      circle.style.left = `${event.clientX - rect.left - radius}px`;
      circle.style.top = `${event.clientY - rect.top - radius}px`;
      circle.classList.add("global-ripple");

      const existingRipple = button.querySelector(".global-ripple");
      if (existingRipple) {
        existingRipple.remove();
      }

      button.appendChild(circle);

      setTimeout(() => {
        circle.remove();
      }, 600);
    };

    document.addEventListener("mousedown", createRipple);
    return () => document.removeEventListener("mousedown", createRipple);
  }, []);

  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
      <Routes>
        {/* Auth Routes - Không cần đăng nhập */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/force-reset-password" element={<ForceResetPassword />} />
        
        {/* Dashboard Routes - Yêu cầu đăng nhập */}
        <Route path="/" element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="products/create" element={<FormProduct />} />
          <Route path="products/edit/:id" element={<FormProduct />} />
          <Route path="products/:id" element={<ProductDetail />} />
          <Route path="categories" element={<Categories />} />
          <Route path="brands" element={<Brands />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:id" element={<OrderDetail />} />
          <Route path="customers" element={<Customers />} />
          <Route path="customers/:id" element={<CustomerDetail />} />
          <Route path="staff" element={<Staff />} />
          <Route path="staff/:id" element={<StaffDetail />} />
          <Route path="roles" element={<Roles />} />
          <Route path="profile" element={<Profile />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="chat" element={<ChatInbox />} />
          <Route path="coupons" element={<Coupons />} />
          <Route path="banners" element={<Banners />} />
          <Route path="inventory/suppliers" element={<Suppliers />} />
          <Route path="inventory/purchase-orders" element={<PurchaseOrders />} />
          <Route path="audit-logs" element={<AuditLogs />} />
          <Route path="inventory" element={<InventoryLogs />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="settings" element={<Settings />} />
          <Route path="store-setting" element={<StoreSetting />} />
          <Route path="*" element={<PagePlaceholder title="Page Not Found" description="The page you are looking for does not exist or has been moved." />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
