const OrderSummary = ({ order }) => {
  return (
    <div className="px-8 py-6 border-b border-gray-300">
      <h2 className="text-xl lg:text-2xl font-semibold text-(--title-color)">Order Summary</h2>

      <div className="grid grid-cols-3 gap-4 text-sm mt-4 text-gray-700">
        <div>
          <p className="text-gray-500 text-sm">Thời gian</p>
          <p className="font-semibold">{order.date}</p>
        </div>
        <div>
          <p className="text-gray-500 text-sm">Số đơn hàng</p>
          <p className="font-semibold">{order.orderNumber}</p>
        </div>
        <div>
          <p className="text-gray-500 text-sm">Phương thức thanh toán</p>
          <p className="font-semibold">{order.paymentMethod}</p>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;
