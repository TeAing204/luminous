import PageTitle from "../components/section/PageTitle";
import { useEffect, useState } from "react";
import CartList from "../features/cart/CartList";
import CartSummary from "../features/cart/CartSummary";
import { useSelector } from "react-redux";
import AOS from "aos";
import "aos/dist/aos.css";

const Cart = () => {
  const cartItems = useSelector(state => state.cart?.data?.items || []);
  const totalPrice = useSelector(state => state.cart?.data?.totalPrice || 0);
  const appliedCoupon = useSelector(state => state.cart?.appliedCoupon);

  const [shipping, setShipping] = useState(0);

  const subtotal = totalPrice;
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
  
  useEffect(() => {
        AOS.init({
          duration: 1000, 
          once: true,   
        });
      }, []);
  return (
    <div className="w-full pb-14">
      <div className="bg-(--main-color)/5 px-4 md:px-10 xl:px-30">
        <PageTitle lable2="Giỏ hàng" />
      </div>

      <div className="px-4 md:px-10 xl:px-30 mt-10 grid grid-cols-1 lg:grid-cols-3 gap-10" data-aos="fade-up">
        <CartList products={cartItems} />

        <CartSummary
          subtotal={subtotal}
          tax={tax}
          discount={discount}
          total={total}
          shipping={shipping}
          setShipping={setShipping}
        />
      </div>
    </div>
  );
};

export default Cart;
