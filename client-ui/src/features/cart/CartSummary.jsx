import { Button, Radio } from "@mui/material";
import { Link } from "react-router-dom";
import { CiBank, CiCreditCard1, CiWallet } from "react-icons/ci";
import { BsPaypal } from "react-icons/bs";
import formatCurrency from "../../utils/formatCurrency";
const CartSummary = ({
  subtotal,
  tax,
  discount,
  total,
  shipping,
  setShipping,
}) => {
  return (
    <div className="bg-white rounded-2xl shadow p-6 h-fit">
      <h2 className="text-xl font-semibold mb-4">Tổng quan đơn hàng</h2>

      <div className="flex justify-between py-2 text-gray-700">
        <span>Tổng phụ</span>
        <span className="font-semibold text-(--title-color)">{formatCurrency(subtotal)}</span>
      </div>

      <div className="pt-2 flex justify-between items-baseline">
        <span className="font-medium text-gray-700">Vận chuyển</span>

        <div className="flex flex-col gap-2 pt-2 text-sm justify-end items-end">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              checked={shipping === 30000}
              onChange={() => setShipping(30000)}
            />
            Tiêu chuẩn - 30.000 ₫
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              checked={shipping === 50000}
              onChange={() => setShipping(50000)}
            />
            Hỏa tốc - 50.000 ₫
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              checked={shipping === 0}
              onChange={() => setShipping(0)}
            />
            Miễn phí 
          </label>
        </div>
      </div>

      <div className="flex justify-between py-2 text-gray-700 mt-2">
        <span>Thuế (VAT)</span>
        <span className="font-semibold">{formatCurrency(tax)}</span>
      </div>

      <div className="flex justify-between py-2 text-gray-700">
        <span>Giảm giá</span>
        <span className="font-semibold text-red-500">-{formatCurrency(discount)}</span>
      </div>

      <div className="flex justify-between py-4 border-t border-gray-300 text-lg font-bold text-(--title-color)">
        <span>Tổng cộng</span>
        <span className="text-(--main-color)">{formatCurrency(total)}</span>
      </div>

      <Button component={Link} to="/checkout" variant="contained" fullWidth sx={{backgroundColor: 'var(--main-color)', py: 1.5, borderRadius: '8px', fontWeight: 'bold', textTransform: 'none', '&:hover': {backgroundColor: 'var(--main-color)', opacity: 0.9}}}>
        Đi đến thanh toán →
      </Button>

      <Button component={Link} to="/shop" variant="outlined" size="large" sx={{borderColor: 'var(--main-color)', color: 'var(--main-color)', textTransform: 'none', mt: 2, borderRadius: 2}} className="w-full">
        ← Tiếp tục mua sắm
      </Button>
      <div className="flex flex-col items-center mt-6 pt-4 border-t border-gray-200">
        <h1 className="text-gray-500">Chúng tôi chấp nhận</h1>
        <div className="flex justify-center items-center gap-4 text-gray-500">
          <CiCreditCard1 className="text-4xl"/>
          <BsPaypal className="text-2xl"/>
          <CiWallet className="text-4xl"/>
          <CiBank className="text-4xl"/>
        </div>
      </div>
    </div>
  );
};

export default CartSummary;
