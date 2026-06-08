import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { fetchCurrentUser, logout } from '../store/slices/authSlice';
import { ClipLoader } from 'react-spinners';
import { MdBlock } from 'react-icons/md';

// Mapping route → permission cần thiết
const ROUTE_PERMISSIONS = {
  '/products': 'PRODUCTS_VIEW',
  '/categories': 'CATEGORIES_VIEW',
  '/brands': 'PRODUCTS_VIEW',
  '/orders': 'ORDERS_VIEW',
  '/coupons': 'COUPONS_VIEW',
  '/customers': 'CUSTOMERS_VIEW',
  '/staff': 'STAFF_VIEW',
  '/roles': 'ROLES_VIEW',
  '/reviews': 'REVIEWS_VIEW',
  '/analytics': 'ANALYTICS_VIEW',
  '/settings': 'SETTINGS_VIEW',
  '/inventory': 'INVENTORY_VIEW',
};

export default function ProtectedRoute({ children }) {
  const dispatch = useDispatch();
  const location = useLocation();
  const { isAuthenticated, loading, initialized, user, permissions } = useSelector((state) => state.auth);

  useEffect(() => {
    // Kiểm tra session khi trang load lần đầu (chưa initialized)
    if (!initialized && !loading) {
      dispatch(fetchCurrentUser());
    }
  }, [dispatch, initialized, loading]);

  // Chưa check session xong → hiện loading, KHÔNG redirect
  if (!initialized || loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <ClipLoader color="#FF87BC" size={40} />
          <p className="text-on-surface-variant font-medium text-sm animate-pulse">Đang xác thực...</p>
        </div>
      </div>
    );
  }

  // Đã check xong mà không authenticated → redirect login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Nếu tài khoản bị buộc đổi mật khẩu và chưa ở trang force-reset-password
  if (user && user.mustChangePassword && location.pathname !== '/force-reset-password') {
    return <Navigate to="/force-reset-password" replace />;
  }

  // Khóa tài khoản ROLE_CUSTOMER không cho vào Admin Dashboard
  if (user && user.role === 'ROLE_CUSTOMER') {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-4">
         <div className="bg-surface-container rounded-3xl p-8 max-w-sm w-full text-center shadow-xl border border-outline-variant">
            <h2 className="text-2xl font-black text-primary mb-2">Access Denied</h2>
            <p className="text-sm text-on-surface-variant mb-6 leading-relaxed">
              Tài khoản của bạn là tài khoản Khách hàng (Customer) nên không có quyền truy cập vào trang Quản trị.
            </p>
            <button 
              onClick={() => dispatch(logout())} 
              className="bg-primary text-on-primary-fixed px-6 py-3 rounded-xl font-bold w-full transition-transform active:scale-95"
            >
              Đăng xuất
            </button>
         </div>
      </div>
    );
  }

  // Kiểm tra quyền truy cập route (Admin bypass)
  const isAdmin = user?.role === 'ROLE_Admin' || user?.role === 'ROLE_ADMIN';
  if (!isAdmin) {
    const currentPath = location.pathname;
    // Tìm route permission phù hợp nhất (hỗ trợ nested routes như /products/create)
    const matchedRoute = Object.keys(ROUTE_PERMISSIONS).find(route => 
      currentPath === route || currentPath.startsWith(route + '/')
    );
    
    if (matchedRoute) {
      const requiredPermission = ROUTE_PERMISSIONS[matchedRoute];
      if (!permissions.includes(requiredPermission)) {
        return (
          <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-4">
            <div className="bg-surface-container rounded-3xl p-10 max-w-md w-full text-center shadow-xl border border-outline-variant">
              <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <MdBlock size={32} className="text-red-400" />
              </div>
              <h2 className="text-2xl font-black text-on-surface mb-2">Không có quyền truy cập</h2>
              <p className="text-sm text-on-surface-variant mb-6 leading-relaxed">
                Tài khoản của bạn không có quyền truy cập trang này. Vui lòng liên hệ Admin để được cấp quyền.
              </p>
              <button 
                onClick={() => window.history.back()} 
                className="bg-primary text-on-primary-fixed px-6 py-3 rounded-xl font-bold w-full transition-transform active:scale-95"
              >
                Quay lại
              </button>
            </div>
          </div>
        );
      }
    }
  }

  return children;
}

