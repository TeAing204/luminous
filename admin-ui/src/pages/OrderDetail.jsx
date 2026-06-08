import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  MdPerson, MdLocalShipping, MdPayments, MdOpenInNew, MdSync,
  MdCheckCircle, MdReceiptLong, MdCheck, MdInventory, MdSave,
  MdContentCopy, MdPrint, MdCancel, MdEdit, MdArrowBack
} from 'react-icons/md';
import Button from '../components/ui/Button';
import api from '../api/axios';
import { toast } from 'react-hot-toast';
import { formatCurrency } from '../utils/formatUtils';
import PrintOrderModal from '../components/order/PrintOrderModal';

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  
  const [isEditingShipping, setIsEditingShipping] = useState(false);
  const [shippingForm, setShippingForm] = useState({
    trackingCode: '',
    shippingUnit: '',
    expectedDeliveryDate: ''
  });

  useEffect(() => {
    fetchOrderDetails();
  }, [id]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/admin/orders/${id}`);
      setOrder(res.data);
      setShippingForm({
        trackingCode: res.data.trackingCode || '',
        shippingUnit: res.data.shippingUnit || '',
        expectedDeliveryDate: res.data.expectedDeliveryDate || ''
      });
    } catch (error) {
      console.error(error);
      toast.error('Lỗi khi tải chi tiết đơn hàng');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (newStatus) => {
    try {
      await api.put(`/admin/orders/${id}/status?status=${newStatus}`);
      toast.success('Đã cập nhật trạng thái đơn hàng');
      fetchOrderDetails();
    } catch (error) {
      console.error(error);
      toast.error('Lỗi khi cập nhật trạng thái');
    }
  };

  const confirmBankTransfer = async () => {
    try {
      await api.put(`/admin/orders/${id}/confirm-bank-transfer`);
      toast.success('Đã xác nhận thanh toán');
      fetchOrderDetails();
    } catch (error) {
      console.error(error);
      toast.error('Lỗi khi xác nhận thanh toán');
    }
  };

  const updateShipping = async () => {
    try {
      const payload = {
        ...shippingForm,
        expectedDeliveryDate: shippingForm.expectedDeliveryDate || null
      };
      await api.put(`/admin/orders/${id}/shipping`, payload);
      toast.success('Đã cập nhật thông tin vận chuyển');
      setIsEditingShipping(false);
      fetchOrderDetails();
    } catch (error) {
      console.error(error);
      toast.error('Lỗi khi cập nhật thông tin vận chuyển');
    }
  };

  if (loading) {
    return <div className="p-10 text-center text-on-surface">Đang tải chi tiết đơn hàng...</div>;
  }

  if (!order) {
    return <div className="p-10 text-center text-error">Không tìm thấy đơn hàng</div>;
  }

  return (
    <div className="flex flex-col h-full relative space-y-10 pb-20">
      
      {/* Header Section */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <button 
            onClick={() => navigate('/orders')} 
            className="flex items-center gap-2 text-sm text-on-surface-variant hover:text-primary transition-colors mb-4"
          >
            <MdArrowBack /> Quay lại danh sách
          </button>
          <div className="flex items-center gap-3 mb-2">
            <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase ${
              order.paymentStatus === 'PAID' ? 'bg-secondary-container/30 text-secondary-fixed' : 'bg-error/20 text-error'
            }`}>
              {order.paymentStatus === 'PAID' ? 'ĐÃ THANH TOÁN' : 'CHƯA THANH TOÁN'}
            </span>
            <span className="text-on-surface-variant text-sm font-medium">Đặt ngày {order.date}</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-on-surface">Đơn hàng #{order.id}</h1>
            <button className="p-1.5 hover:bg-surface-container-highest rounded-lg text-on-surface-variant transition-colors" title="Sao chép ID">
              <MdContentCopy size={18} />
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {order.paymentMethod === 'BANK_TRANSFER' && order.paymentStatus === 'UNPAID' && (
            <Button variant="primary" icon={<MdPayments />} onClick={confirmBankTransfer}>
              Xác nhận thanh toán
            </Button>
          )}
          {order.status !== 'CANCELED' && (
            <Button variant="outline" className="text-error border-error/30 hover:bg-error/10 hover:border-error/50" icon={<MdCancel />}
              onClick={() => updateStatus('CANCELED')}
            >
              Hủy đơn
            </Button>
          )}
          
          <Button variant="outline" className="text-on-surface hover:bg-surface-container-highest" icon={<MdPrint />} onClick={() => setIsPrintModalOpen(true)}>
            In đơn hàng
          </Button>

          <select 
            className="bg-surface-container border border-outline-variant rounded-xl text-sm outline-none px-4 py-2 text-on-surface font-semibold"
            value={order.status}
            onChange={(e) => updateStatus(e.target.value)}
          >
            <option value="PENDING">Chờ xử lý</option>
            <option value="PROCESSING">Đang xử lý</option>
            <option value="SHIPPED">Đang giao</option>
            <option value="COMPLETED">Hoàn thành</option>
            <option value="CANCELED">Đã hủy</option>
          </select>
        </div>
      </section>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Order Items Card */}
          <div className="bg-surface-container-low rounded-[1.5rem] overflow-hidden shadow-xl border border-outline-variant">
            <div className="p-6 md:p-8 border-b border-outline-variant flex justify-between items-center bg-surface-container">
              <h3 className="text-lg font-bold text-on-surface">Danh sách Sản phẩm</h3>
              <span className="bg-surface-container-highest text-on-surface-variant px-3 py-1 rounded-lg text-xs font-bold border border-outline-variant">
                {order.items?.length || 0} sản phẩm
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-surface-container-high text-on-surface-variant uppercase text-[10px] font-black tracking-widest border-y border-outline-variant">
                  <tr>
                    <th className="px-6 py-4">Sản phẩm</th>
                    <th className="px-6 py-4">Đơn giá</th>
                    <th className="px-6 py-4">Số lượng</th>
                    <th className="px-6 py-4 text-right">Thành tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30 bg-surface-container-low">
                  {order.items?.map((item, index) => (
                    <tr key={index} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="px-6 py-4 flex items-center gap-4">
                        <div className="h-14 w-14 rounded-xl bg-surface-container-highest flex items-center justify-center overflow-hidden border border-outline-variant shrink-0">
                          <img className="h-full w-full object-cover" src={item.imageUrl || `https://ui-avatars.com/api/?name=${item.productName}`} alt={item.productName} />
                        </div>
                        <div>
                          <p className="font-bold text-on-surface group-hover:text-primary transition-colors cursor-pointer">{item.productName}</p>
                          <p className="text-xs text-on-surface-variant">{item.variantInfo || 'Standard'} • SKU: {item.sku || 'N/A'}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-on-surface-variant">{formatCurrency(item.price)}</td>
                      <td className="px-6 py-4 text-sm font-black text-on-surface">{item.quantity}</td>
                      <td className="px-6 py-4 text-sm font-bold text-right text-on-surface">{formatCurrency(item.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Details Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Customer Info Card */}
            <div className="bg-surface-container-low p-6 md:p-8 rounded-[1.5rem] shadow-xl border border-outline-variant group hover:border-outline-variant transition-colors">
              <div className="flex items-center gap-3 mb-6">
                <MdPerson className="text-primary size-6" />
                <h3 className="text-lg font-bold text-on-surface">Thông tin Khách hàng</h3>
              </div>
              <div className="flex items-center gap-4 mb-6">
                <img className="w-14 h-14 rounded-full object-cover ring-2 ring-primary/20 group-hover:ring-primary/50 transition-all shadow-lg" src={order.avatar || 'https://ui-avatars.com/api/?name=U'} alt={order.customer} />
                <div>
                  <p className="text-lg font-black text-on-surface group-hover:text-primary transition-colors">{order.customer || 'Khách vãng lai'}</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mt-1">ID: {order.customerId || 'N/A'}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <span className="material-symbols-outlined text-on-surface-variant text-lg">mail</span>
                  <span className="font-medium text-on-surface-variant">{order.customerEmail || 'Không có Email'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span className="material-symbols-outlined text-on-surface-variant text-lg">call</span>
                  <span className="font-medium text-on-surface-variant">{order.customerPhone || 'Không có SĐT'}</span>
                </div>
              </div>
            </div>

            {/* Shipping Info Card */}
            <div className="bg-surface-container-low p-6 md:p-8 rounded-[1.5rem] shadow-xl border border-outline-variant">
              <div className="flex items-center gap-3 mb-6">
                <MdLocalShipping className="text-secondary size-6" />
                <h3 className="text-lg font-bold text-on-surface">Thông tin Giao hàng</h3>
              </div>
              <div className="space-y-6">
                 <div>
                   <p className="text-[10px] text-on-surface-variant uppercase font-black tracking-widest mb-1.5">Địa chỉ nhận</p>
                   <p className="text-sm font-medium leading-relaxed text-on-surface">
                     {order.shippingAddress || 'Chưa cung cấp địa chỉ'}
                   </p>
                 </div>
                 
                 {!isEditingShipping ? (
                   <div className="flex justify-between items-start gap-4">
                      <div>
                        <p className="text-[10px] text-on-surface-variant uppercase font-black tracking-widest mb-1.5">Đơn vị / Phương thức</p>
                        <div className="flex flex-col gap-1">
                          <p className="font-bold text-on-surface text-sm">{order.shippingMethod || 'Tiêu chuẩn'}</p>
                          <p className="text-sm text-on-surface-variant">{order.shippingUnit || 'N/A'}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-on-surface-variant uppercase font-black tracking-widest mb-1.5">Mã vận đơn</p>
                        <p className="font-mono text-sm font-bold text-secondary cursor-pointer hover:underline mb-1">{order.trackingCode || 'Đang chờ'}</p>
                        <p className="text-xs text-on-surface-variant">Dự kiến giao: {order.expectedDeliveryDate || 'Chưa rõ'}</p>
                      </div>
                      <button 
                        onClick={() => setIsEditingShipping(true)}
                        className="p-2 hover:bg-surface-container-highest rounded-lg transition-colors text-primary ml-auto"
                        title="Edit Shipping"
                      >
                        <MdEdit size={20} />
                      </button>
                   </div>
                 ) : (
                   <div className="bg-surface-container p-4 rounded-xl border border-outline-variant space-y-4">
                     <div>
                       <label className="text-xs font-bold text-on-surface-variant uppercase">Đơn vị vận chuyển</label>
                       <input 
                         type="text" 
                         value={shippingForm.shippingUnit}
                         onChange={(e) => setShippingForm({...shippingForm, shippingUnit: e.target.value})}
                         className="w-full bg-surface-container-highest text-sm px-3 py-2 rounded-lg text-on-surface mt-1 outline-none border border-transparent focus:border-primary/50"
                         placeholder="e.g. GHN, Viettel Post"
                       />
                     </div>
                     <div>
                       <label className="text-xs font-bold text-on-surface-variant uppercase">Mã vận đơn</label>
                       <input 
                         type="text" 
                         value={shippingForm.trackingCode}
                         onChange={(e) => setShippingForm({...shippingForm, trackingCode: e.target.value})}
                         className="w-full bg-surface-container-highest text-sm px-3 py-2 rounded-lg text-on-surface mt-1 outline-none border border-transparent focus:border-primary/50"
                         placeholder="Tracking Code"
                       />
                     </div>
                     <div>
                       <label className="text-xs font-bold text-on-surface-variant uppercase">Ngày dự kiến giao</label>
                       <input 
                         type="date" 
                         value={shippingForm.expectedDeliveryDate}
                         onChange={(e) => setShippingForm({...shippingForm, expectedDeliveryDate: e.target.value})}
                         className="w-full bg-surface-container-highest text-sm px-3 py-2 rounded-lg text-on-surface mt-1 outline-none border border-transparent focus:border-primary/50"
                       />
                     </div>
                     <div className="flex gap-2 justify-end mt-2">
                       <button 
                         onClick={() => setIsEditingShipping(false)}
                         className="px-3 py-1.5 text-xs font-bold text-on-surface-variant hover:bg-surface-container-highest rounded-md transition-colors"
                       >
                         Hủy
                       </button>
                       <button 
                         onClick={updateShipping}
                         className="px-3 py-1.5 text-xs font-bold bg-primary text-on-primary rounded-md hover:bg-primary/90 transition-colors flex items-center gap-1"
                       >
                         <MdSave /> Lưu
                       </button>
                     </div>
                   </div>
                 )}
               </div>
            </div>

            {/* Payment Info Card */}
            <div className="bg-surface-container-low p-6 md:p-8 rounded-[1.5rem] shadow-xl border border-outline-variant md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <MdPayments className="text-[#ff97b4] size-6" />
                <h3 className="text-lg font-bold text-on-surface">Thông tin Thanh toán</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-surface-container p-4 rounded-xl border border-outline-variant">
                  <p className="text-[10px] text-on-surface-variant uppercase font-black tracking-widest mb-2">Phương thức</p>
                  <div className="flex items-center gap-3">
                    <p className="font-bold text-sm text-on-surface">{order.paymentMethod || 'KHÔNG RÕ'}</p>
                  </div>
                </div>
                <div className="bg-surface-container p-4 rounded-xl border border-outline-variant">
                  <p className="text-[10px] text-on-surface-variant uppercase font-black tracking-widest mb-2">Mã giao dịch</p>
                  <p className="font-mono text-sm font-bold text-on-surface">{order.transactionId || 'Chưa có'}</p>
                </div>
                <div className="bg-surface-container p-4 rounded-xl border border-outline-variant">
                  <p className="text-[10px] text-on-surface-variant uppercase font-black tracking-widest mb-2">Trạng thái</p>
                  <div className={`flex items-center gap-1.5 ${order.paymentStatus === 'PAID' ? 'text-primary' : 'text-error'}`}>
                    <MdCheckCircle size={16} />
                    <p className="font-bold text-sm">{order.paymentStatus}</p>
                  </div>
                </div>
              </div>
            </div>
            
          </div>
        </div>

        {/* Right Column (Sticky Summary) */}
        <div className="lg:sticky lg:top-24 space-y-8">
          
          {/* Summary Card */}
          <div className="bg-surface-container-low p-8 rounded-[1.5rem] shadow-2xl border border-outline-variant relative overflow-hidden">
            <div className="absolute top-[-10%] right-[-10%] p-4 opacity-5">
              <MdReceiptLong className="text-[120px] text-primary" />
            </div>
            <h3 className="text-xl font-bold text-on-surface mb-8 relative z-10">Tổng thanh toán</h3>
            
            <div className="space-y-4 mb-8 relative z-10 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant font-medium">Tạm tính</span>
                <span className="font-bold text-on-surface">{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant font-medium">Phí vận chuyển</span>
                <span className="font-bold text-on-surface">{formatCurrency(order.shippingFee)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-on-surface-variant font-medium">Giảm giá</span>
                  <span className="text-primary font-bold">-{formatCurrency(order.discountAmount)}</span>
                </div>
              )}
              
              <div className="pt-6 mt-4 border-t border-outline-variant flex justify-between items-end">
                <div>
                  <span className="text-[10px] text-on-surface-variant font-black uppercase tracking-widest">Tổng cộng</span>
                  <p className="text-3xl font-black bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent leading-none mt-2">
                    {formatCurrency(order.totalAmount)}
                  </p>
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </div>
      <PrintOrderModal isOpen={isPrintModalOpen} onClose={() => setIsPrintModalOpen(false)} order={order} />
    </div>
  );
}
