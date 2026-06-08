import { Button } from "@mui/material";
import CartItem from "./CartItem";
import { useDispatch, useSelector } from "react-redux";
import { FiTrash2, FiX } from "react-icons/fi";
import { useState } from "react";
import api from "../../api/axios";
import { toast } from "react-hot-toast";
import { updateServerCartQuantity, updateLocalCartQuantity, removeFromServerCart, removeFromLocalCart, clearCart, clearServerCart, applyCoupon, removeCoupon } from "./cartSlice";

const CartList = ({ products }) => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector(state => state.auth);
  const { appliedCoupon } = useSelector(state => state.cart);
  const totalPrice = useSelector(state => state.cart?.data?.totalPrice || 0);
  
  const [couponCode, setCouponCode] = useState(appliedCoupon?.code || "");
  const [isValidating, setIsValidating] = useState(false);

  const onQtyChange = (item, val) => {
    const newQty = Math.max(1, item.quantity + val);
    if (isAuthenticated && item.cartItemId) {
        dispatch(updateServerCartQuantity({ cartItemId: item.cartItemId, quantity: newQty }));
    } else {
        dispatch(updateLocalCartQuantity({ variantId: item.variantId, quantity: newQty }));
    }
  };

  const onRemove = (item) => {
    if (isAuthenticated && item.cartItemId) {
        dispatch(removeFromServerCart(item.cartItemId));
    } else {
        dispatch(removeFromLocalCart(item.variantId));
    }
  };

  const onClearAll = () => {
    if (products.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa tất cả sản phẩm trong giỏ hàng?")) return;

    if (isAuthenticated) {
      dispatch(clearServerCart());
    }
    dispatch(clearCart());
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error("Vui lòng nhập mã giảm giá");
      return;
    }
    if (products.length === 0) {
      toast.error("Giỏ hàng trống");
      return;
    }
    
    try {
      setIsValidating(true);
      const res = await api.get('/coupons/validate', {
        params: { code: couponCode.trim(), orderValue: totalPrice }
      });
      dispatch(applyCoupon(res.data));
      toast.success("Áp dụng mã giảm giá thành công!");
    } catch (err) {
      dispatch(removeCoupon());
      toast.error(err.response?.data?.message || err.response?.data || "Mã giảm giá không hợp lệ hoặc không đủ điều kiện");
    } finally {
      setIsValidating(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode("");
    dispatch(removeCoupon());
    toast.success("Đã gỡ mã giảm giá");
  };

  return (
    <div className="lg:col-span-2 bg-white rounded-2xl shadow p-6">
      <div className="hidden md:grid grid-cols-5 font-semibold pb-3 border-b border-gray-200 text-(--main-color)">
        <div className="col-span-2">Sản phẩm</div>
        <div className="text-center">Giá</div>
        <div className="text-center">Số lượng</div>
        <div className="text-right">Tổng</div>
      </div>

      <div className="divide-y divide-gray-200">
        {products.length > 0 ? products.map((item) => (
          <CartItem
            key={item.variantId || item.cartItemId}
            item={item}
            onQtyChange={onQtyChange}
            onRemove={onRemove}
          />
        )) : (
            <div className="text-center py-10 text-gray-500">Giỏ hàng của bạn đang trống!</div>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-12 py-6 border-t border-gray-200 gap-6">
        <div className="flex flex-row items-center md:col-span-8 relative">
          <input
            className="border px-4 py-2 rounded-l-lg outline-none w-2/3 border-gray-300 focus:border-(--main-color) transition-all duration-200"
            placeholder="Mã giảm giá"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            disabled={appliedCoupon || isValidating}
          />
          {appliedCoupon && (
            <button 
              onClick={handleRemoveCoupon}
              className="absolute right-[35%] text-gray-400 hover:text-red-500 transition-colors"
              title="Gỡ mã giảm giá"
            >
              <FiX size={20} />
            </button>
          )}
          <button 
            className={`text-white border py-2 px-4 rounded-r-lg transition-all duration-300 ${
              appliedCoupon 
                ? 'bg-green-600 border-green-600 cursor-default' 
                : 'bg-gray-800 border-black hover:bg-(--main-color) hover:border-(--main-color) cursor-pointer'
            }`}
            onClick={appliedCoupon ? undefined : handleApplyCoupon}
            disabled={isValidating || appliedCoupon}
          >
            {isValidating ? 'Đang xử lý...' : (appliedCoupon ? 'Đã áp dụng' : 'Áp dụng')}
          </button>
        </div>

        <div className="md:col-span-4 flex md:justify-end">
          <Button 
            variant="outlined" 
            className="gap-x-1" 
            size="large" 
            color="error" 
            onClick={onClearAll}
            disabled={products.length === 0}
            sx={{textTransform: 'none', borderRadius: '8px'}}
          >
            <FiTrash2 className="text-base"/>
            Xóa tất cả
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CartList;
