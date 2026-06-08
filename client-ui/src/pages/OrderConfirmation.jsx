import { Button } from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import PageTitle from "../components/section/PageTitle";
import formatCurrency from "../utils/formatCurrency";
import { useEffect, useState } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import { HiOutlineClipboardList, HiOutlineCog, HiOutlineTruck, HiOutlineCheckCircle } from "react-icons/hi";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

const paymentLabels = {
  COD: "Thanh toán khi nhận hàng",
  BANK_TRANSFER: "Chuyển khoản ngân hàng",
  MOMO: "Ví MoMo",
  VNPAY: "VNPay",
};

const STATUS_STEPS = [
  { key: "PENDING",    label: "Chờ xử lý",    icon: HiOutlineClipboardList },
  { key: "PROCESSING", label: "Đang xử lý",   icon: HiOutlineCog },
  { key: "SHIPPED",    label: "Đang giao",     icon: HiOutlineTruck },
  { key: "COMPLETED",  label: "Hoàn thành",    icon: HiOutlineCheckCircle },
];

const OrderTimeline = ({ orderId, token }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) return;
    axios
      .get(`${API_BASE_URL}/orders/${orderId}/status-history`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      .then((res) => setHistory(res.data))
      .catch(() => setHistory([]))
      .finally(() => setLoading(false));
  }, [orderId]);

  // Xác định step hiện tại
  const reachedStatuses = new Set(history.map((h) => h.status));
  // Luôn có PENDING (trạng thái tạo đơn)
  reachedStatuses.add("PENDING");

  const isCanceled = reachedStatuses.has("CANCELED");

  if (loading) {
    return (
      <div className="flex gap-3 py-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex-1 h-2 bg-gray-200 rounded-full animate-pulse" />
        ))}
      </div>
    );
  }

  if (isCanceled) {
    return (
      <div className="flex items-center gap-2 py-3 text-red-500">
        <FaTimesCircle size={18} />
        <span className="text-sm font-medium">Đơn hàng đã bị hủy</span>
      </div>
    );
  }

  return (
    <div className="mt-2">
      <div className="flex items-start justify-between relative">
        {/* Connector line */}
        <div className="absolute top-4 left-4 right-4 h-0.5 bg-gray-200 z-0" />

        {STATUS_STEPS.map((step, idx) => {
          const done = reachedStatuses.has(step.key);
          const Icon = step.icon;
          return (
            <div key={step.key} className="flex flex-col items-center z-10 flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-white transition-all duration-300 ${
                  done
                    ? "bg-gradient-to-br from-pink-400 to-pink-600 shadow-md shadow-pink-200"
                    : "bg-gray-200"
                }`}
              >
                <Icon size={15} className={done ? "text-white" : "text-gray-400"} />
              </div>
              <span
                className={`text-[10px] mt-1.5 text-center leading-tight font-medium ${
                  done ? "text-(--main-color)" : "text-gray-400"
                }`}
              >
                {step.label}
              </span>
              {history.find((h) => h.status === step.key) && (
                <span className="text-[9px] text-gray-400 mt-0.5">
                  {new Date(history.find((h) => h.status === step.key).changedAt).toLocaleDateString("vi-VN")}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const OrderConfirmation = () => {
  const location = useLocation();
  const order = location.state?.order;
  const token = localStorage.getItem("token");

  useEffect(() => {
    AOS.init({ duration: 1000, once: true });
  }, []);

  if (!order) {
    return (
      <div className="px-2 md:px-10 xl:px-30 py-20 text-center">
        <p className="text-gray-500 text-lg mb-4">Không tìm thấy thông tin đơn hàng.</p>
        <Button
          component={Link}
          to="/products"
          variant="contained"
          sx={{ bgcolor: "var(--main-color)" }}
        >
          Tiếp tục mua sắm
        </Button>
      </div>
    );
  }

  return (
    <div>
      {/* Page Title */}
      <div className="px-2 md:px-10 xl:px-30 bg-(--main-color)/5">
        <PageTitle lable2="Xác nhận đơn hàng" />
      </div>

      {/* Nội dung */}
      <div className="px-2 md:px-10 xl:px-30 py-12 grid lg:grid-cols-2 gap-10">
        {/* Left: Success message + actions */}
        <div data-aos="fade-up">
          <div className="flex flex-col items-center text-center mb-8">
            <FaCheckCircle className="text-green-500 text-6xl mb-4" />
            <h2 className="text-2xl font-bold text-(--title-color) mb-2">
              Đặt hàng thành công!
            </h2>
            <p className="text-gray-500">
              Cảm ơn bạn đã mua hàng. Đơn hàng <span className="font-semibold text-(--main-color)">#{order.orderId}</span> đã được tạo.
            </p>
          </div>

          {/* Thông tin giao hàng */}
          <div className="bg-gray-50 rounded-xl p-6 mb-4">
            <h3 className="font-semibold text-(--title-color) text-lg mb-3">Thông tin giao hàng</h3>
            <div className="space-y-2 text-sm text-gray-600">
              {order.shippingAddress && (
                <p><span className="font-medium">Địa chỉ:</span> {order.shippingAddress}</p>
              )}
              {order.paymentMethod && (
                <p><span className="font-medium">Thanh toán:</span> {paymentLabels[order.paymentMethod] || order.paymentMethod}</p>
              )}
              <p><span className="font-medium">Trạng thái:</span> Chờ xử lý</p>
            </div>
          </div>

          {/* Order Timeline */}
          <div className="bg-white border border-pink-100 rounded-xl p-5 mb-6 shadow-sm">
            <h3 className="font-semibold text-(--title-color) text-sm mb-4 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-(--main-color) rounded-full inline-block" />
              Trạng thái đơn hàng
            </h3>
            <OrderTimeline orderId={order.orderId} token={token} />
          </div>

          <div className="flex items-center justify-between gap-4">
            <Button
              component={Link}
              to="/products"
              size="large"
              variant="outlined"
              sx={{ borderColor: "var(--main-color)", color: "var(--main-color)", flex: 1 }}
            >
              Tiếp tục mua sắm
            </Button>
            <Button
              component={Link}
              to="/account"
              size="large"
              variant="contained"
              sx={{ bgcolor: "var(--main-color)", flex: 1 }}
            >
              Xem đơn hàng
            </Button>
          </div>
        </div>

        {/* Right: Order summary */}
        <div data-aos="fade-up-left">
          <div className="w-full h-8 bg-(--main-color)/20 rounded-full"></div>
          <div className="bg-(--cream-color) overflow-hidden mx-4 -mt-4 rounded-xs p-6">
            {/* Order info */}
            <div className="border-b border-gray-300 pb-4 mb-4">
              <h3 className="font-semibold text-(--title-color) text-lg mb-2">Tổng quan đơn hàng</h3>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Mã đơn hàng</span>
                <span className="font-mono font-semibold">#{order.orderId}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 mt-1">
                <span>Ngày đặt</span>
                <span>{order.createdAt}</span>
              </div>
            </div>

            {/* Items */}
            {order.items && order.items.length > 0 && (
              <div className="divide-y divide-gray-200 mb-4">
                {order.items.map((item, index) => (
                  <div key={index} className="flex gap-3 py-3">
                    {item.imageUrl && (
                      <img src={item.imageUrl} className="w-14 h-14 rounded-lg object-cover" />
                    )}
                    <div className="flex-1">
                      <p className="font-medium text-(--title-color) text-sm">{item.productName}</p>
                      {item.variantInfo && (
                        <p className="text-xs text-gray-500">{item.variantInfo}</p>
                      )}
                      <p className="text-xs mt-1">
                        {item.quantity} × {formatCurrency(item.price)}
                      </p>
                    </div>
                    <div className="text-sm font-semibold self-center">
                      {formatCurrency(item.subtotal)}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Totals */}
            <div className="border-t border-gray-300 pt-4 space-y-2 text-sm">
              {order.shippingFee != null && (
                <div className="flex justify-between">
                  <span>Vận chuyển</span>
                  <span>{order.shippingFee > 0 ? formatCurrency(order.shippingFee) : "Miễn phí"}</span>
                </div>
              )}
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Giảm giá</span>
                  <span>-{formatCurrency(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-lg border-t border-dashed border-gray-300 pt-3 mt-2">
                <span>Tổng cộng</span>
                <span className="text-(--main-color)">{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
