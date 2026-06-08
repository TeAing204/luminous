import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchWishlist, removeFromWishlist, clearWishlist } from '../../features/wishlist/wishlistSlice';
import { Link, useNavigate } from 'react-router-dom';
import { FaHeartBroken, FaShoppingCart, FaTrashAlt } from 'react-icons/fa';
import { Snackbar, Alert } from '@mui/material';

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

  const handleAddToCart = (item) => {
    navigate(`/products/${item.productId}`);
  };

  if (!isAuthenticated) return null;

  return (
    <div>
      <div className="flex justify-between items-end border-b border-gray-200 pb-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-(--title-color)">Yêu thích</h1>
          <p className="text-gray-500 mt-1 text-sm">{items.length} sản phẩm được lưu</p>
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
        <div className="flex justify-center py-10">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-black"></div>
        </div>
      )}

      {status === 'succeeded' && items.length === 0 && (
        <div className="text-center py-10 bg-gray-50 rounded-2xl">
          <FaHeartBroken className="mx-auto h-12 w-12 text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Chưa có sản phẩm nào</h3>
          <p className="text-gray-500 mb-6 text-sm">Hãy dạo quanh và thêm những sản phẩm bạn yêu thích nhé.</p>
          <Link
            to="/products"
            className="inline-flex items-center px-6 py-2.5 bg-(--main-color) text-white text-sm font-medium rounded-lg hover:bg-opacity-90 transition-colors"
          >
            Tiếp tục mua sắm
          </Link>
        </div>
      )}

      {status === 'succeeded' && items.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map((item) => (
            <div key={item.productId} className="group relative bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col">
              <Link to={`/products/${item.productId}`} className="block relative aspect-square overflow-hidden bg-white p-4">
                <img
                  src={item.mainImageUrl || 'https://via.placeholder.com/400'}
                  alt={item.name}
                  className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                />
              </Link>
              
              <div className="p-4 flex-1 flex flex-col bg-gray-50/50">
                <Link to={`/products/${item.productId}`}>
                  <h3 className="text-sm font-medium text-(--title-color) line-clamp-2 hover:text-(--main-color) transition-colors min-h-[40px]">
                    {item.name}
                  </h3>
                </Link>
                <div className="mt-2 mb-4">
                  <span className="text-base font-bold text-(--main-color)">
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price)}
                  </span>
                </div>
                
                <div className="mt-auto flex gap-2">
                  <button
                    onClick={() => handleAddToCart(item)}
                    className="flex-1 flex justify-center items-center px-3 py-2 bg-(--main-color) text-white text-xs font-semibold uppercase tracking-wider rounded hover:opacity-90 transition-opacity"
                  >
                    <FaShoppingCart className="mr-1.5" />
                    Tùy chọn
                  </button>
                  <button
                    onClick={() => handleRemove(item.productId)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded border border-transparent transition-all"
                    title="Xóa khỏi yêu thích"
                  >
                    <FaTrashAlt />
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