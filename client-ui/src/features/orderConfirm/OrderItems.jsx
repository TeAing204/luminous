const OrderItems = ({ items }) => {
  return (
    <div className="divide-y divide-gray-300">
      {items.map((item) => (
        <div key={item.id} className="flex items-center gap-4 px-8 py-5">
          <img src={item.image} alt={item.name} className="w-14 h-14 rounded-lg object-cover" />

          <div className="flex-1">
            <p className="font-medium text-gray-800">{item.name}</p>
            <p className="text-xs text-gray-500">
              Pack: {item.pack} <br /> Qty: {item.qty}
            </p>
          </div>

          <p className="font-semibold text-gray-800">${item.price.toFixed(2)}</p>
        </div>
      ))}
    </div>
  );
};

export default OrderItems;
