import { Box } from "@mui/material";
import { useSelector, useDispatch } from "react-redux";
import formatCurrency from "../../utils/formatCurrency";
import { useState } from "react";
import api from "../../api/axios";
import { toast } from "react-hot-toast";
import { applyCoupon, removeCoupon } from "../cart/cartSlice";
import { FiX } from "react-icons/fi";

const OrderSummary = () => {
  const cartItems = useSelector(state => state.cart?.data?.items || []);
  const totalPrice = useSelector(state => state.cart?.data?.totalPrice || 0);
  const { appliedCoupon } = useSelector(state => state.cart);
  const dispatch = useDispatch();

  const [couponCode, setCouponCode] = useState(appliedCoupon?.code || "");
  const [isValidating, setIsValidating] = useState(false);

  const subtotal = totalPrice;
  const shipping = 0;
  const tax = 0;
  
  let discount = 0;
  if (appliedCoupon) {
      if (appliedCoupon.discountType === 'PERCENT') {
          discount = (subtotal * appliedCoupon.discountValue) / 100;
          if (appliedCoupon.maxDiscount && discount > appliedCoupon.maxDiscount) {
              discount = appliedCoupon.maxDiscount;
          }
      } else if (appliedCoupon.discountType === 'FIXED') {
          discount = appliedCoupon.discountValue;
      }
      if (discount > subtotal) {
          discount = subtotal;
      }
  }

  const total = subtotal + shipping + tax - discount;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error("Vui lòng nhập mã giảm giá");
      return;
    }
    if (cartItems.length === 0) {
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
    <Box className="bg-white shadow rounded-2xl p-6">
      <h2 className="text-xl font-semibold mb-6 text-(--title-color)">
        Tổng quan đơn hàng
      </h2>

      <div className="divide-y divide-gray-300 border-t border-gray-300">
        {cartItems.length > 0 ? (
          cartItems.map((item, index) => (
            <div key={index} className="flex gap-3 py-4">
              <img src={item.imageUrl} className="w-16 h-16 rounded-lg object-cover" />
              <div className="flex-1">
                <h4 className="font-medium text-(--title-color)">{item.productName}</h4>
                <p className="text-sm text-gray-500">
                  {item.variantName || item.sku || ""}
                </p>
                <p className="mt-1">
                  {item.quantity} × <b className="text-(--title-color) font-semibold">{formatCurrency(item.price)}</b>
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="py-6 text-center text-gray-500">
            Giỏ hàng trống
          </div>
        )}
      </div>

      {/* Totals */}
      <div className="text-sm mt-6 space-y-2 border-t border-gray-300 py-4">
        <div className="flex justify-between">
          <span>Tổng phụ</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>Vận chuyển</span>
          <span>{shipping === 0 ? "Miễn phí" : formatCurrency(shipping)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-red-500">
            <span>Giảm giá</span>
            <span>-{formatCurrency(discount)}</span>
          </div>
        )}

        <div className="flex justify-between font-semibold text-lg border-t border-dashed border-gray-300 pt-3">
          <span>Tổng</span>
          <span>{formatCurrency(total)}</span>
        </div>
      </div>

      {/* Coupon Input */}
      <div className="flex flex-row items-center pt-6 border-t border-gray-300 relative">
          <input
            className="border px-4 py-2 rounded-l-lg outline-none w-1/2 md:w-full flex-1 border-gray-300 focus:border-(--main-color) transition-all duration-200"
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
      <div className="text-center mt-6 text-sm text-gray-600">
        🔒 Secure Checkout
      </div>
    </Box>
  );
};

export default OrderSummary;
