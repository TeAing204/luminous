import { useEffect, useState, Fragment } from "react";
import { useDispatch, useSelector } from "react-redux";
import { MdKeyboardArrowDown } from "react-icons/md";
import { CircularProgress, Button, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from "@mui/material";
import OrderDetailAccordion from "./OrderDetailAccordion";
import { fetchMyOrders, cancelOrder } from "../order/orderSlice";
import formatCurrency from "../../utils/formatCurrency";

const statusLabels = {
  PENDING: "Chờ xử lý",
  PROCESSING: "Đang xử lý",
  SHIPPED: "Đang giao",
  COMPLETED: "Hoàn thành",
  CANCELED: "Đã hủy",
};

const statusColors = {
  PENDING: "text-yellow-500",
  PROCESSING: "text-blue-500",
  SHIPPED: "text-indigo-500",
  COMPLETED: "text-green-500",
  CANCELED: "text-red-500",
};

const Orders = () => {
  const [openItem, setOpenItem] = useState(null);
  const [cancelDialog, setCancelDialog] = useState({ open: false, orderId: null });
  const dispatch = useDispatch();
  const { orders, loading } = useSelector(state => state.order);

  useEffect(() => {
    dispatch(fetchMyOrders());
  }, [dispatch]);

  const toggleOpen = (id) => {
    setOpenItem(openItem === id ? null : id);
  };

  const handleCancelClick = (orderId) => {
    setCancelDialog({ open: true, orderId });
  };

  const handleConfirmCancel = () => {
    if (cancelDialog.orderId) {
      dispatch(cancelOrder(cancelDialog.orderId));
    }
    setCancelDialog({ open: false, orderId: null });
  };

  const handleCloseCancel = () => {
    setCancelDialog({ open: false, orderId: null });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <CircularProgress sx={{ color: "var(--main-color)" }} />
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-4 justify-between mb-6 w-full items-center">
        <h1 className="text-2xl text-(--title-color) font-semibold">
          Đơn hàng ({orders.length})
        </h1>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-lg mb-2">Bạn chưa có đơn hàng nào</p>
          <p className="text-sm">Hãy bắt đầu mua sắm để tạo đơn hàng đầu tiên!</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-800 font-semibold text-sm border-b border-gray-200">
                <th className="py-3">Mã đơn</th>
                <th className="py-3">Ngày đặt</th>
                <th className="py-3">Trạng thái</th>
                <th className="py-3">Tổng tiền</th>
                <th></th>
              </tr>
            </thead>

            <tbody className="text-sm">
              {orders.map((item) => (
                <Fragment key={item.orderId}> 
                  <tr className="border-b border-gray-200">
                    <td className="py-4 font-mono">#{item.orderId}</td>
                    <td className="text-gray-600">{item.createdAt}</td>
                    <td>
                      <span
                        className={`font-medium flex items-center gap-2 ${
                          statusColors[item.status] || "text-gray-500"
                        }`}
                      >
                        ● {statusLabels[item.status] || item.status}
                      </span>
                    </td>
                    <td className="font-semibold">{formatCurrency(item.totalAmount)}</td>
                    <td className="flex items-center gap-2 py-4">
                      {item.status === "PENDING" && (
                        <Button 
                          size="small" 
                          color="error" 
                          variant="text"
                          onClick={() => handleCancelClick(item.orderId)}
                          sx={{ textTransform: "none", minWidth: "auto", fontSize: "12px" }}
                        >
                          Hủy
                        </Button>
                      )}
                      <MdKeyboardArrowDown
                        size={22}
                        className={`cursor-pointer bg-gray-100 rounded-full transition-transform ${
                          openItem === item.orderId ? "rotate-180" : ""
                        }`}
                        onClick={() => toggleOpen(item.orderId)}
                      />
                    </td>
                  </tr>

                  {/* Accordion row */}
                  {openItem === item.orderId && (
                    <tr>
                      <td colSpan={5}>
                        <OrderDetailAccordion order={item} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Cancel Confirmation Dialog */}
      <Dialog
        open={cancelDialog.open}
        onClose={handleCloseCancel}
        PaperProps={{
          style: { borderRadius: 12, padding: "8px" }
        }}
      >
        <DialogTitle className="font-semibold text-gray-800">
          Xác nhận hủy đơn hàng
        </DialogTitle>
        <DialogContent>
          <DialogContentText className="text-gray-600">
            Bạn có chắc chắn muốn hủy đơn hàng <b>#{cancelDialog.orderId}</b>? Hành động này không thể hoàn tác.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ pb: 2, px: 3 }}>
          <Button onClick={handleCloseCancel} variant="outlined" sx={{ textTransform: "none", color: "gray", borderColor: "lightgray" }}>
            Quay lại
          </Button>
          <Button onClick={handleConfirmCancel} variant="contained" color="error" autoFocus sx={{ textTransform: "none" }}>
            Xác nhận hủy
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Orders;
