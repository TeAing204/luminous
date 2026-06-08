import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchWishlist, removeFromWishlist, clearWishlist } from '../features/wishlist/wishlistSlice';
import { Link, useNavigate } from 'react-router-dom';
import { FaHeartBroken, FaShoppingCart, FaTrashAlt, FaArrowRight } from 'react-icons/fa';
import { Snackbar, Alert } from '@mui/material';
import { useState } from 'react';

const Wishlist = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, status } = useSelector((state) => state.wishlist);
  const { isAuthenticated } = useSelector((state) => state.auth);
  
  const [toastState, setToastState] = useState({ open: false, severity: 'success', message: '' });

  const handleCloseToast = () => {
    setToastState(prev => ({ ...prev, open: false }));
  };

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchWishlist());
    }
  }, [dispatch, isAuthenticated]);

  const handleRemove = (productId) => {
    dispatch(removeFromWishlist(productId)).then(() => {
      setToastState({ open: true, severity: 'success', message: 'Đã xóa khỏi danh sách yêu thích' });
    });
  };

  const handleClear = () => {
    if (window.confirm("Bạn có chắc muốn xóa tất cả sản phẩm yêu thích?")) {
      dispatch(clearWishlist()).then(() => {
        setToastState({ open: true, severity: 'success', message: 'Đã xóa toàn bộ danh sách yêu thích' });
      });
    }
  };

  const handleAddToCart = (product) => {
    // Assuming adding first variant or basic product to cart
    // Since Wishlist tracks Product (not variant), we might need to redirect to product detail
    // or add directly if variant selection is not mandatory.
    // For now, redirect to product detail is safest for cosmetics with variants.
    navigate(`/product/${product.slug}`);
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <FaHeartBroken className="mx-auto h-24 w-24 text-gray-300 mb-6" />
        <h2 className="text-3xl font-light text-gray-800 mb-4">Danh sách yêu thích trống</h2>
        <p className="text-gray-500 mb-8">Vui lòng đăng nhập để lưu và xem các sản phẩm yêu thích của bạn.</p>
        <Link
          to="/login"
          className="inline-flex items-center px-8 py-3 bg-black text-white text-sm font-medium hover:bg-gray-800 transition-colors duration-300"
        >
          Đăng nhập ngay
          <FaArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <div className="flex justify-between items-end border-b border-gray-200 pb-6 mb-8">
        <div>
          <h1 className="text-4xl font-light text-gray-900 tracking-tight">Danh sách yêu thích</h1>
          <p className="text-gray-500 mt-2">{items.length} sản phẩm được lưu</p>
        </div>
        {items.length > 0 && (
          <button
            onClick={handleClear}
            className="flex items-center text-sm text-gray-500 hover:text-red-600 transition-colors"
          >
            <FaTrashAlt className="h-4 w-4 mr-2" />
            Xóa tất cả
          </button>
        )}
      </div>

      {status === 'loading' && (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
        </div>
      )}

      {status === 'succeeded' && items.length === 0 && (
        <div className="text-center py-20 bg-gray-50 rounded-2xl">
          <FaHeartBroken className="mx-auto h-16 w-16 text-gray-300 mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">Chưa có sản phẩm nào</h3>
          <p className="text-gray-500 mb-6">Hãy dạo quanh và thêm những sản phẩm bạn yêu thích nhé.</p>
          <Link
            to="/products"
            className="inline-flex items-center px-6 py-3 bg-black text-white text-sm font-medium hover:bg-gray-800 transition-colors"
          >
            Tiếp tục mua sắm
          </Link>
        </div>
      )}

      {status === 'succeeded' && items.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map((item) => (
            <div key={item.productId} className="group relative bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-xl transition-all duration-300">
              <Link to={`/product/${item.slug}`} className="block relative aspect-square overflow-hidden bg-gray-100">
                <img
                  src={item.mainImageUrl || 'https://via.placeholder.com/400'}
                  alt={item.name}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
              </Link>
              
              <div className="p-5">
                <Link to={`/product/${item.slug}`}>
                  <h3 className="text-lg font-medium text-gray-900 line-clamp-1 hover:text-rose-500 transition-colors">
                    {item.name}
                  </h3>
                </Link>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-lg font-semibold text-gray-900">
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price)}
                  </span>
                </div>
                
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => handleAddToCart(item)}
                    className="flex-1 flex justify-center items-center px-4 py-2 bg-black text-white text-sm font-medium rounded hover:bg-gray-800 transition-colors"
                  >
                    <FaShoppingCart className="h-4 w-4 mr-2" />
                    Tùy chọn
                  </button>
                  <button
                    onClick={() => handleRemove(item.productId)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded border border-transparent transition-all"
                    title="Xóa khỏi yêu thích"
                  >
                    <FaTrashAlt className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      <Snackbar 
        open={toastState.open} 
        autoHideDuration={3000} 
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseToast} severity={toastState.severity} sx={{ width: '100%' }}>
          {toastState.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default Wishlist;
