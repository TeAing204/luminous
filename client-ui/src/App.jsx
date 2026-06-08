
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import MainLayout from './layouts/MainLayout'
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Account from './pages/Account';
import SignIn from './pages/SignIn';
import Register from './pages/Register';
import VerifyOtp from './pages/VerifyOtp';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import OrderConfirmation from './pages/OrderConfirmation';
import SearchResult from './pages/SearchResult';
import Wishlist from './pages/Wishlist';
import Contact from './pages/Contact';
import About from './pages/About';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSettings } from './features/appSettings/appSettingsSlice';
import { fetchCurrentUser } from './features/auth/authSlice';
import { fetchServerCart } from './features/cart/cartSlice';
import { fetchWishlist } from './features/wishlist/wishlistSlice';
import { fetchUnreadCount, fetchNotifications } from './features/notification/notificationSlice';
import { Toaster } from 'react-hot-toast';
import ChatWidget from './features/chat/ChatWidget';
import { useOrderNotificationWebSocket } from './hooks/useOrderNotificationWebSocket';

function App() {
  const dispatch = useDispatch();
  const { initialized, isAuthenticated } = useSelector(state => state.auth);

  // Kích hoạt WebSocket lắng nghe Order Notification
  useOrderNotificationWebSocket();

  useEffect(() => {
    dispatch(fetchSettings());
    // Kiểm tra session hiện tại khi app load (cookie JWT)
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  // Global click ripple effect cho tất cả thẻ button
  useEffect(() => {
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

  // Khi đã xác nhận user đang đăng nhập → fetch giỏ hàng, wishlist và thông báo từ server
  useEffect(() => {
    if (initialized && isAuthenticated) {
      dispatch(fetchServerCart());
      dispatch(fetchWishlist());
      dispatch(fetchUnreadCount());
      dispatch(fetchNotifications());
    }
  }, [initialized, isAuthenticated, dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout/>}>      
          <Route path='/' element={<Home/>}/>
          <Route path='/products' element={<Products/>}/>
          <Route path='/products/:productId' element={<ProductDetail/>}/>
          <Route path='/cart' element={<Cart/>}/>
          <Route path='/checkout' element={<Checkout/>}/>
          <Route path='/account' element={<Account/>}/>
          <Route path='/login' element={<SignIn/>}/>
          <Route path='/register' element={<Register/>}/>
          <Route path='/verify-otp' element={<VerifyOtp/>}/>
          <Route path='/forgot-password' element={<ForgotPassword/>}/>
          <Route path='/reset-password' element={<ResetPassword/>}/>
          <Route path='/order-confirmation' element={<OrderConfirmation/>}/>
          <Route path='/search-result' element={<SearchResult/>}/>
          <Route path='/contact' element={<Contact/>}/>
          <Route path='/about' element={<About/>}/>
          <Route path='/wishlist' element={<Navigate to="/account" state={{ tab: 'wishlist' }} replace />}/>
        </Route>
      </Routes>
      {/* Toaster và ChatWidget đặt trong BrowserRouter để có thể dùng useNavigate nếu cần */}
      <Toaster position="top-right" />
      <ChatWidget />
    </BrowserRouter>
  )
}

export default App
