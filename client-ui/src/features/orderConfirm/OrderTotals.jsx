const OrderTotals = ({ order }) => {
  return (
    <div className="px-8 py-6 border-t border-gray-300 text-sm text-gray-700 font-medium">
      <div className="flex justify-between py-1">
        <span>Tổng phụ</span>
        <span>${order.subtotal.toFixed(2)}</span>
      </div>

      <div className="flex justify-between py-1">
        <span>Phí vận chuyển</span>
        <span>${order.shipping.toFixed(2)}</span>
      </div>

      <div className="flex justify-between py-1 mb-3">
        <span>Thuế</span>
        <span>${order.tax.toFixed(2)}</span>
      </div>

      <div className="flex justify-between font-semibold text-lg text-(--title-color) border-t pt-4 border-gray-300">
        <span>Tổng đơn hàng</span>
        <span>${order.total.toFixed(2)}</span>
      </div>
    </div>
  );
};

export default OrderTotals;
