import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MdAddCircle, MdFilterList, MdDownload, MdVisibility } from 'react-icons/md';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { fetchOrders } from '../store/slices/orderSlice';
import useOrderFilter from '../hooks/useOrderFilter';
import Pagination from '../components/Pagination';
import exportApi from '../api/exportApi';
import toast from 'react-hot-toast';
import { formatCurrency } from '../utils/formatUtils';

export default function Orders() {
  const dispatch = useDispatch();
  const { items: orders, pagination, loading } = useSelector(state => state.orders);
  const { params, searchParams, updateFilters } = useOrderFilter();

  const tabs = ['Tất cả', 'Chờ xử lý', 'Đang xử lý', 'Đang giao', 'Hoàn thành', 'Đã hủy'];

  useEffect(() => {
    dispatch(fetchOrders(params));
  }, [dispatch, params]);

  const activeTab = params.statusFilter || 'Tất cả';

  const handleExport = async () => {
    try {
        const toastId = toast.loading('Đang chuẩn bị file tải xuống...');
        const response = await exportApi.exportOrders();
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'orders.xlsx');
        document.body.appendChild(link);
        link.click();
        link.remove();
        toast.success('Tải dữ liệu thành công!', { id: toastId });
    } catch (error) {
        toast.error('Lỗi khi tải file Excel');
    }
  };

  return (
    <div className="flex flex-col h-full relative lg:px-4">
      {/* Page Header & Tabs */}
      <div className="mb-8 md:mb-10 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-on-surface">Quản lý Đơn hàng</h2>
            <p className="text-on-surface-variant mt-1 text-sm md:text-base">Theo dõi và xử lý các đơn đặt hàng từ khách hàng</p>
          </div>
          <Button icon={<MdAddCircle />}>
            Tạo đơn mới
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[var(--color-surface-container-highest)] overflow-x-auto no-scrollbar gap-4 md:gap-8 min-w-full">
          {tabs.map(tab => (
            <button 
              key={tab}
              onClick={() => {
                let statusFilterValue = null;
                switch (tab) {
                  case 'Tất cả': statusFilterValue = null; break;
                  case 'Chờ xử lý': statusFilterValue = 'PENDING'; break;
                  case 'Đang xử lý': statusFilterValue = 'PROCESSING'; break;
                  case 'Đang giao': statusFilterValue = 'SHIPPED'; break;
                  case 'Hoàn thành': statusFilterValue = 'COMPLETED'; break;
                  case 'Đã hủy': statusFilterValue = 'CANCELED'; break;
                }
                updateFilters({ statusFilter: statusFilterValue })
              }}
              className={`pb-4 px-2 whitespace-nowrap border-b-2 font-semibold text-sm transition-all ${
                activeTab === tab || (activeTab === 'PENDING' && tab === 'Chờ xử lý') || (activeTab === 'PROCESSING' && tab === 'Đang xử lý') || (activeTab === 'SHIPPED' && tab === 'Đang giao') || (activeTab === 'COMPLETED' && tab === 'Hoàn thành') || (activeTab === 'CANCELED' && tab === 'Đã hủy') 
                  ? 'border-primary text-primary' 
                  : 'border-transparent text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Main Data Table */}
      <div className="bg-surface-container-low rounded-xl overflow-hidden shadow-2xl">
        <div className="p-4 md:p-6 border-b border-[var(--color-surface-container-highest)] flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-surface-container-high/30">
          <div className="flex gap-3 w-full md:w-auto overflow-x-auto no-scrollbar pb-2 md:pb-0">
            <select 
              className="bg-primary/10 border border-primary/20 hover:border-primary/40 text-primary font-bold rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary/40 text-sm outline-none cursor-pointer transition-all shadow-[0_0_15px_-3px_rgba(var(--color-primary-rgb),0.2)]"
              value={`${params.sortBy || 'createdAt'}-${params.sortDir || 'desc'}`}
              onChange={(e) => {
                const [sb, sd] = e.target.value.split('-');
                updateFilters({ sortBy: sb, sortDir: sd });
              }}
            >
              <option value="createdAt-desc" className="bg-surface-container text-on-surface">Mới nhất (Mặc định)</option>
              <option value="createdAt-asc" className="bg-surface-container text-on-surface">Cũ nhất</option>
              <option value="totalAmount-desc" className="bg-surface-container text-on-surface">Giá trị cao nhất</option>
              <option value="totalAmount-asc" className="bg-surface-container text-on-surface">Giá trị thấp nhất</option>
            </select>

            {(searchParams.get('statusFilter') || searchParams.get('sortBy') || searchParams.get('sortDir')) && (
              <button 
                onClick={() => updateFilters({ statusFilter: null, status: null, sortBy: null, sortDir: null, pageNumber: 1 })} 
                className="whitespace-nowrap px-4 py-2 bg-error/10 text-error font-bold rounded-xl border border-error/20 text-sm hover:bg-error/20 transition-colors"
              >
                Xóa lọc
              </button>
            )}

            <button onClick={handleExport} className="whitespace-nowrap px-4 py-2 bg-surface-container rounded-xl border border-[var(--color-surface-container-highest)] text-xs font-bold uppercase tracking-wider text-on-surface-variant flex items-center gap-2 hover:bg-surface-bright transition-colors">
              <MdDownload size={16} /> Xuất Excel
            </button>
          </div>
          <div className="flex w-full md:w-auto items-center justify-between md:justify-end gap-3">
             <span className="text-xs text-on-surface-variant font-medium">Đang hiển thị {orders.length} đơn hàng</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-separate border-spacing-0 min-w-[800px]">
            <thead className="bg-surface-container-high/50 text-on-surface-variant uppercase text-[10px] font-bold tracking-[0.1em]">
              <tr>
                <th className="px-6 md:px-8 py-4 font-bold border-b border-[var(--color-surface-container-highest)]">Mã Đơn</th>
                <th className="px-6 md:px-8 py-4 font-bold border-b border-[var(--color-surface-container-highest)]">Khách hàng</th>
                <th className="px-6 md:px-8 py-4 font-bold border-b border-[var(--color-surface-container-highest)]">Ngày đặt</th>
                <th className="px-6 md:px-8 py-4 font-bold border-b border-[var(--color-surface-container-highest)]">Tổng tiền</th>
                <th className="px-6 md:px-8 py-4 font-bold border-b border-[var(--color-surface-container-highest)]">Trạng thái</th>
                <th className="px-6 md:px-8 py-4 font-bold border-b border-[var(--color-surface-container-highest)] text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-surface-container-highest)]">
              {orders.map(order => (
                <tr 
                  key={order.id} 
                  onClick={() => window.location.href = `/orders/${order.id}`}
                  className="group hover:bg-[var(--color-surface-bright)] transition-all cursor-pointer"
                >
                  <td className="px-6 md:px-8 py-5 text-primary font-bold">{order.id}</td>
                  <td className="px-6 md:px-8 py-5">
                    <div className="flex items-center gap-3">
                      <img className="h-10 w-10 rounded-full object-cover" src={order.avatar || 'https://ui-avatars.com/api/?name=U'} alt={order.customer} />
                      <span className="text-sm font-semibold text-on-surface">{order.customer}</span>
                    </div>
                  </td>
                  <td className="px-6 md:px-8 py-5 text-sm text-on-surface-variant">{order.date}</td>
                  <td className="px-6 md:px-8 py-5 font-mono text-sm font-bold">{formatCurrency(order.amount)}</td>
                  <td className="px-6 md:px-8 py-5">
                    <Badge status={order.status} />
                  </td>
                  <td className="px-6 md:px-8 py-5 text-right flex justify-end">
                    <button className="p-2 text-on-surface-variant hover:text-primary transition-colors hover:bg-surface-container-higher rounded-lg">
                      <MdVisibility size={20} />
                    </button>
                  </td>
                </tr>
              ))}
              {loading && (
                <tr>
                  <td colSpan="6" className="p-10 text-center text-on-surface-variant">Đang tải danh sách đơn hàng...</td>
                </tr>
              )}
              {!loading && orders.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-10 text-center text-on-surface-variant">Không tìm thấy đơn hàng nào phù hợp.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination */}
      </div>

        <div className="pt-6">
          <Pagination
            pagination={pagination}
            searchParams={searchParams}
            updateFilters={updateFilters}
          />
        </div>
    </div>
  );
}
