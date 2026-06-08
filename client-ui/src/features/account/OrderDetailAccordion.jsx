import { useState } from "react";
import formatCurrency from "../../utils/formatCurrency";
import ReviewModal from "./ReviewModal";

const paymentLabels = {
  COD: "Thanh toán khi nhận hàng",
  BANK_TRANSFER: "Chuyển khoản ngân hàng",
  MOMO: "Ví MoMo",
  VNPAY: "VNPay",
};

const OrderDetailAccordion = ({ order }) => {
  const items = order.items ?? [];
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const handleOpenReview = (item) => {
    // Chúng ta cần productId để đánh giá
    // Giả sử item có thuộc tính productId (từ backend)
    setSelectedProduct({ id: item.productId, name: item.productName });
    setReviewModalOpen(true);
  };

  return (
    <div className="px-6 pb-6 bg-white">
      {/* Order Details */}
      <div className="py-4">
        <h3 className="font-medium text-xl text-(--title-color) mb-3">
          Chi tiết đơn hàng
        </h3>

        <div className="flex flex-wrap gap-6 text-sm text-gray-600">
          <div className="flex gap-2">
            <span className="font-semibold">Ngày đặt:</span>
            <span>{order.createdAt}</span>
          </div>

          <div className="flex gap-2">
            <span className="font-semibold">Thanh toán:</span>
            <span>{paymentLabels[order.paymentMethod] || order.paymentMethod}</span>
          </div>

          {order.trackingCode && (
            <div className="flex gap-2">
              <span className="font-semibold">Mã vận đơn:</span>
              <span className="font-mono">{order.trackingCode} {order.shippingUnit ? `(${order.shippingUnit})` : ''}</span>
            </div>
          )}

          {order.expectedDeliveryDate && (
            <div className="flex gap-2">
              <span className="font-semibold">Dự kiến giao:</span>
              <span>{order.expectedDeliveryDate}</span>
            </div>
          )}
        </div>
      </div>

      {/* List order items */}
      <div className="divide-y divide-gray-200">
        {items.map((item, index) => (
          <div key={index} className="flex items-center py-4 gap-4">
            {item.imageUrl && (
              <img
                src={item.imageUrl}
                className="w-16 h-16 rounded-md object-cover"
              />
            )}

            <div className="flex-1">
              <p className="font-medium text-(--title-color)">
                {item.productName}
              </p>

              <p className="text-xs text-gray-500 mt-1">
                {item.variantInfo && `${item.variantInfo} · `}SL: {item.quantity}
              </p>
            </div>

            <div className="text-right flex flex-col items-end gap-2">
              <div className="text-sm font-semibold text-(--title-color)">
                {formatCurrency(item.subtotal)}
              </div>
              {order.status === 'COMPLETED' && (
                <button 
                  onClick={() => handleOpenReview(item)}
                  className="text-[11px] font-semibold text-white bg-(--main-color) hover:bg-black px-3 py-1 rounded transition-colors"
                >
                  Viết đánh giá
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-4 bg-gray-50 rounded-xl px-6 py-4 text-sm">
        <div className="flex justify-between py-1">
          <span className="text-gray-600">Tổng phụ:</span>
          <span>{formatCurrency(order.totalAmount)}</span>
        </div>
        {order.shippingFee != null && (
          <div className="flex justify-between py-1">
            <span className="text-gray-600">Vận chuyển:</span>
            <span>{order.shippingFee > 0 ? formatCurrency(order.shippingFee) : "Miễn phí"}</span>
          </div>
        )}
        {order.discountAmount > 0 && (
          <div className="flex justify-between py-1">
            <span className="text-gray-600">Giảm giá:</span>
            <span className="text-green-600">-{formatCurrency(order.discountAmount)}</span>
          </div>
        )}
        <div className="flex justify-between pt-3 mt-2 border-t">
          <span className="font-semibold">Tổng cộng:</span>
          <span className="font-bold text-(--main-color)">
            {formatCurrency(order.totalAmount)}
          </span>
        </div>
      </div>

      {/* Address + Shipping Method */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
        {order.shippingAddress && (
          <div>
            <h4 className="font-semibold text-(--title-color) mb-2">
              Địa chỉ giao hàng
            </h4>
            <p className="text-gray-600">{order.shippingAddress}</p>
          </div>
        )}

        {order.shippingMethod && (
          <div>
            <h4 className="font-semibold text-(--title-color) mb-2">
              Phương thức vận chuyển
            </h4>
            <p className="text-gray-600">{order.shippingMethod}</p>
          </div>
        )}
      </div>
      
      {/* Review Modal */}
      {selectedProduct && (
        <ReviewModal 
          open={reviewModalOpen} 
          onClose={() => setReviewModalOpen(false)} 
          productId={selectedProduct.id} 
          productName={selectedProduct.name} 
        />
      )}
    </div>
  );
};

export default OrderDetailAccordion;