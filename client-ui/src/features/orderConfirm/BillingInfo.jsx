const BillingInfo = ({ billing }) => {
  return (
    <div>
      <h1 className="text-4xl md:text-5xl font-semibold text-(--title-color)">
        Cảm ơn bạn đã mua hàng!
      </h1>

      <p className="text-gray-600 mt-4">
        Đơn hàng của bạn sẽ được xử lý trong vòng 24 giờ trong ngày làm việc.
      </p>

      <h2 className="font-semibold text-xl mt-10 mb-4 text-(--title-color)">Địa chỉ thanh toán</h2>

      <div className="space-y-4 text-sm text-gray-700">
        <p>
          <span className="font-semibold block">Tên</span>
          {billing.name}
        </p>

        <p>
          <span className="font-semibold block">Địa chỉ</span>
          {billing.address}
        </p>

        <p>
          <span className="font-semibold block">Điện thoại</span>
          {billing.phone}
        </p>

        <p>
          <span className="font-semibold block">Email</span>
          {billing.email}
        </p>
      </div>
    </div>
  );
};

export default BillingInfo;
