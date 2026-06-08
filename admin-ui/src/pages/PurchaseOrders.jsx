import React, { useState, useEffect } from 'react';
import { MdSearch, MdAdd, MdClose, MdVisibility, MdCheckCircle, MdCancel } from 'react-icons/md';
import toast from 'react-hot-toast';
import { ClipLoader } from 'react-spinners';
import purchaseOrderApi from '../api/purchaseOrderApi';
import supplierApi from '../api/supplierApi';
import { formatCurrency } from '../utils/formatUtils';

export default function PurchaseOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [suppliers, setSuppliers] = useState([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  
  // Create form state
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [note, setNote] = useState('');
  const [items, setItems] = useState([]); // { productVariantId, quantity, importPrice }

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    fetchOrders();
    fetchSuppliers();
  }, [page]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await purchaseOrderApi.getAll({ page, size: 10, sortBy: 'createdAt', sortDir: 'desc' });
      setOrders(res.data.content);
      setTotalPages(res.data.totalPages);
    } catch (error) {
      toast.error('Lỗi khi tải đơn nhập hàng');
    } finally {
      setLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const res = await supplierApi.getAll({ size: 100 });
      setSuppliers(res.data.content);
    } catch (error) {
      console.error(error);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    if (!window.confirm(`Xác nhận chuyển trạng thái đơn nhập thành ${status}?`)) return;
    try {
      await purchaseOrderApi.updateStatus(id, status);
      toast.success('Cập nhật trạng thái thành công!');
      fetchOrders();
    } catch (error) {
      toast.error('Lỗi khi cập nhật trạng thái');
    }
  };

  const handleSubmit = async () => {
    if (!selectedSupplierId) return toast.error('Vui lòng chọn nhà cung cấp');
    if (items.length === 0) return toast.error('Vui lòng thêm ít nhất 1 sản phẩm');

    try {
      await purchaseOrderApi.create({
        supplierId: selectedSupplierId,
        note,
        items
      });
      toast.success('Tạo phiếu nhập thành công!');
      setIsDrawerOpen(false);
      fetchOrders();
    } catch (error) {
      toast.error('Lỗi khi tạo phiếu nhập');
    }
  };

  return (
    <div>
      <div className="flex flex-col h-full relative space-y-6 pb-20 mx-auto lg:px-4">

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-extrabold text-on-surface tracking-tight">Phiếu Nhập Kho</h1>
            <p className="text-on-surface-variant font-medium max-w-lg">Quản lý phiếu nhập kho từ nhà cung cấp.</p>
          </div>
          <button 
            onClick={() => setIsDrawerOpen(true)}
            className="bg-gradient-to-br from-primary to-secondary text-on-primary-fixed font-bold px-8 py-3.5 rounded-xl flex items-center gap-2 shadow-xl border border-primary/30"
          >
            <MdAdd size={20} />
            Tạo phiếu nhập
          </button>
        </div>

        {/* Table Container */}
        <div className="bg-surface-container rounded-xl overflow-hidden shadow-2xl border border-outline-variant">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-surface-container-high/60 border-b border-outline-variant">
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">ID Phiếu</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Nhà cung cấp</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Tổng tiền</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Trạng thái</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Ngày tạo</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="text-center py-16">
                      <ClipLoader color="#FF87BC" size={32} />
                    </td>
                  </tr>
                ) : orders.map((order) => (
                    <tr key={order.id} className="hover:bg-surface-container-highest/50 transition-colors">
                      <td className="px-6 py-5 font-bold text-on-surface">PO-{order.id}</td>
                      <td className="px-6 py-5 text-sm">{order.supplier?.name}</td>
                      <td className="px-6 py-5 text-sm text-primary font-bold">{formatCurrency(order.totalAmount || 0)}</td>
                      <td className="px-6 py-5">
                        {order.status === 'PENDING' && <span className="bg-warning/10 text-warning px-2.5 py-1 rounded-full text-xs font-bold border border-warning/20">Chờ duyệt</span>}
                        {order.status === 'COMPLETED' && <span className="bg-success/10 text-success px-2.5 py-1 rounded-full text-xs font-bold border border-success/20">Hoàn thành (Đã nhập kho)</span>}
                        {order.status === 'CANCELLED' && <span className="bg-error/10 text-error px-2.5 py-1 rounded-full text-xs font-bold border border-error/20">Đã huỷ</span>}
                      </td>
                      <td className="px-6 py-5 text-sm text-on-surface-variant">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</td>
                      <td className="px-6 py-5 text-right">
                        {order.status === 'PENDING' && (
                          <div className="flex items-center justify-end gap-2">
                            <button onClick={() => handleUpdateStatus(order.id, 'COMPLETED')} className="p-2 text-success hover:bg-success/10 rounded-lg transition-colors" title="Duyệt phiếu & Nhập kho">
                              <MdCheckCircle size={20} />
                            </button>
                            <button onClick={() => handleUpdateStatus(order.id, 'CANCELLED')} className="p-2 text-error hover:bg-error/10 rounded-lg transition-colors" title="Huỷ phiếu">
                              <MdCancel size={20} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Basic Create Drawer */}
      <div className={`fixed inset-0 z-[100] transition-all duration-500 flex justify-end ${isDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsDrawerOpen(false)}></div>
        <div className={`w-full max-w-lg bg-surface-container-low h-full flex flex-col shadow-2xl relative z-10 ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="p-8 border-b border-outline-variant flex justify-between">
            <h2 className="text-2xl font-black text-on-surface">Tạo Phiếu Nhập Kho</h2>
            <button onClick={() => setIsDrawerOpen(false)}><MdClose size={24}/></button>
          </div>
          <div className="flex-1 overflow-y-auto p-8 space-y-6">
            <select className="w-full bg-surface-container border border-transparent rounded-xl p-3" value={selectedSupplierId} onChange={e => setSelectedSupplierId(e.target.value)}>
                <option value="">-- Chọn Nhà cung cấp --</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            {/* Giả định: Admin sẽ nhập ID Product Variant vào đây do chưa thiết kế giao diện chọn phức tạp */}
            <div className="border border-outline-variant p-4 rounded-xl space-y-4">
                <h3 className="font-bold text-sm">Thêm sản phẩm (Nhập ID Biến thể)</h3>
                <div className="flex gap-2">
                    <input id="vId" type="number" placeholder="Variant ID" className="w-1/3 bg-surface-container p-2 rounded" />
                    <input id="vQty" type="number" placeholder="Số lượng" className="w-1/3 bg-surface-container p-2 rounded" />
                    <input id="vPrice" type="number" placeholder="Giá nhập" className="w-1/3 bg-surface-container p-2 rounded" />
                    <button className="bg-primary text-on-primary px-4 rounded" onClick={() => {
                        const id = document.getElementById('vId').value;
                        const qty = document.getElementById('vQty').value;
                        const price = document.getElementById('vPrice').value;
                        if(id && qty && price) {
                            setItems([...items, { productVariantId: id, quantity: qty, importPrice: price }]);
                        }
                    }}>Thêm</button>
                </div>
                <ul className="text-sm">
                    {items.map((it, idx) => (
                        <li key={idx}>Variant ID: {it.productVariantId} | SL: {it.quantity} | Giá: {it.importPrice}</li>
                    ))}
                </ul>
            </div>
            <textarea className="w-full bg-surface-container border border-transparent rounded-xl p-3" placeholder="Ghi chú" value={note} onChange={e => setNote(e.target.value)}></textarea>
          </div>
          <div className="p-6 border-t border-outline-variant flex gap-4">
            <button onClick={() => setIsDrawerOpen(false)} className="flex-1 bg-surface-container py-3 rounded-xl font-bold">Huỷ</button>
            <button onClick={handleSubmit} className="flex-1 bg-primary text-on-primary py-3 rounded-xl font-bold">Lưu Phiếu Nhập</button>
          </div>
        </div>
      </div>
    </div>
  );
}
