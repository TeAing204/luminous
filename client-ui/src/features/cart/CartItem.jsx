import { Button } from "@mui/material";
import { FiTrash2 } from "react-icons/fi";
import formatCurrency from "../../utils/formatCurrency";

const CartItem = ({ item, onQtyChange, onRemove }) => {
  return (
    <div className="py-6 grid grid-cols-1 md:grid-cols-5 gap-4">
      <div className="flex gap-4 col-span-2">
        <img
          src={item.imageUrl}
          className="w-20 h-20 rounded-lg object-cover"
          alt=""
        />
        <div>
          <h3 className="font-semibold text-(--title-color)">{item.productName}</h3>
          <p className="text-sm text-gray-500">
            {item.variantName}
          </p>
          <Button
            variant="outlined"
            sx={{
              textTransform: "none",
              height: "24px",
              fontSize: "12px",
              color: "red",
              borderColor: "red",
              mt: 1,
            }}
            onClick={() => onRemove(item)}
            className="flex items-center gap-1 mt-2"
          >
            <FiTrash2 size={13} /> Xóa
          </Button>
        </div>
      </div>
      {/* Desktop layout */}
      <div className="hidden md:flex flex-col justify-center items-center">
        <span className="font-semibold">{formatCurrency(item.price)}</span>
        {item.oldPrice && (
          <span className="line-through text-gray-400 text-sm">
            {formatCurrency(item.oldPrice)}
          </span>
        )}
      </div>

      <div className="hidden md:flex justify-center items-center gap-2">
        <button
          className="border px-2 rounded cursor-pointer"
          onClick={() => onQtyChange(item, -1)}
        >
          {" "}
          -{" "}
        </button>
        <span>{item.quantity}</span>
        <button
          className="border px-2 rounded cursor-pointer"
          onClick={() => onQtyChange(item, 1)}
        >
          {" "}
          +{" "}
        </button>
      </div>

      <div className="hidden md:flex items-center justify-end font-semibold">
        {formatCurrency(item.quantity * item.price)}
      </div>
      {/* Mobile info */}
      <div className="mt-2 md:hidden text-sm text-gray-600">
        <div className="flex justify-between">
          <span>Giá:</span>
          <span className="font-semibold">{formatCurrency(item.price)}</span>
        </div>

        <div className="flex justify-between items-center mt-1">
          <span>Số lượng:</span>
          <div className="flex items-center gap-2">
            <button
              className="border px-2 rounded cursor-pointer"
              onClick={() => onQtyChange(item, -1)}
            >
              {" "}
              -{" "}
            </button>
            <span>{item.quantity}</span>
            <button
              className="border px-2 rounded cursor-pointer"
              onClick={() => onQtyChange(item, 1)}
            >
              {" "}
              +{" "}
            </button>
          </div>
        </div>

        <div className="flex justify-between mt-1">
          <span>Tổng:</span>
          <span className="font-semibold">
            {formatCurrency(item.quantity * item.price)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
