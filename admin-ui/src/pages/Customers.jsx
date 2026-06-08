import React, { useState, useEffect } from 'react';
import { 
  MdFileDownload, MdSearch, 
  MdVisibility, MdChevronLeft, MdChevronRight, 
  MdCheckCircle, MdVerified, MdSync, MdClose 
} from 'react-icons/md';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
  fetchCustomers, toggleCustomerStatus, toggleSelectId, 
  selectAll, deselectAll 
} from '../store/slices/customerSlice';
import toast from 'react-hot-toast';
import useCustomerFilter from '../hooks/useCustomerFilter';
import { ClipLoader } from 'react-spinners';
import Badge from '../components/ui/Badge';
import Pagination from '../components/Pagination';
import exportApi from '../api/exportApi';
import { formatCurrency } from '../utils/formatUtils';

export default function Customers() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, pagination, loading, selectedIds } = useSelector(state => state.customers);

  const { params, searchParams, updateFilters, clearFilters } = useCustomerFilter();
  const [localSearch, setLocalSearch] = useState(params.keyword || '');
  const [searchTimeout, setSearchTimeout] = useState(null);

  // Main fetch effect
  useEffect(() => {
    dispatch(fetchCustomers(params));
  }, [dispatch, params]);

  // Handle local keyword typing -> URL Sync
  useEffect(() => {
    if (searchTimeout) clearTimeout(searchTimeout);
    const timeout = setTimeout(() => {
      if (localSearch !== (params.keyword || '')) {
         updateFilters({ keyword: localSearch || null });
      }
    }, 500);
    setSearchTimeout(timeout);
    return () => clearTimeout(timeout);
  }, [localSearch]);

  const handleReset = () => {
    setLocalSearch('');
    clearFilters();
  };

  const toggleSelectAll = (e) => {
    if (e.target.checked) dispatch(selectAll());
    else dispatch(deselectAll());
  };

  const handleToggleStatus = (id) => {
    dispatch(toggleCustomerStatus(id))
      .unwrap()
      .then((res) => toast.success(res.message))
      .catch((err) => toast.error(err));
  };

  const handleExport = async () => {
    try {
        const toastId = toast.loading('Đang chuẩn bị file tải xuống...');
        const response = await exportApi.exportCustomers();
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'customers.xlsx');
        document.body.appendChild(link);
        link.click();
        link.remove();
        toast.success('Tải dữ liệu thành công!', { id: toastId });
    } catch (error) {
        toast.error('Lỗi khi tải file Excel');
    }
  };

  return (
    <div className="flex flex-col h-full relative min-h-[calc(100vh-100px)] lg:mx-4">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-10">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-on-surface tracking-tight mb-2">Khách hàng</h1>
          <p className="text-on-surface-variant text-sm md:text-base">Quản lý và phân loại cơ sở dữ liệu khách hàng.</p>
        </div>
        <div className="flex flex-wrap gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 no-scrollbar">
          <button onClick={handleExport} className="whitespace-nowrap bg-surface-container-highest text-primary px-5 py-2.5 rounded-3xl font-bold flex items-center gap-2 transition-all hover:bg-surface-bright active:scale-95 shadow-lg">
            <MdFileDownload size={20} />
            Xuất Excel
          </button>
        </div>
      </div>

      {/* Search + Batch Actions */}
      <div className="bg-surface-container p-4 rounded-xl flex flex-col md:flex-row justify-between items-center border border-outline-variant shadow-lg gap-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-center flex-1 w-full">
          <div className="flex flex-col xl:flex-row gap-3 w-full hide-scrollbar">
            <div className="relative flex-1 min-w-[200px]">
              <MdSearch size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" />
              <input 
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant rounded-lg pl-12 pr-4 py-3 focus:ring-2 focus:ring-primary/30 text-on-surface placeholder:text-outline text-sm outline-none transition-all" 
                placeholder="Tìm kiếm khách hàng..." 
                type="text"
              />
            </div>

            <div className="flex flex-wrap md:flex-nowrap items-center gap-3">
              <select 
                value={params.status || ''}
                onChange={(e) => updateFilters({ status: e.target.value || null })}
                className="bg-surface-container-low border border-transparent hover:border-outline-variant rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/30 text-on-surface text-sm outline-none cursor-pointer flex-1">
                <option value="">Tất cả Trạng thái</option>
                <option value="ACTIVE">Đang hoạt động</option>
                <option value="BANNED">Đã bị khóa</option>
              </select>

              {(params.keyword || params.status) && (
                <button onClick={handleReset} className="px-4 py-2 bg-error/10 border border-error/20 text-error font-bold hover:bg-error/20 rounded-lg text-sm transition-colors whitespace-nowrap">
                  Xóa lọc
                </button>
              )}
            </div>
          </div>
          
          {selectedIds.length > 0 && (
            <div className="flex items-center gap-3 w-full md:w-auto">
              <span className="text-[11px] font-black uppercase tracking-widest text-primary whitespace-nowrap">{selectedIds.length} đã chọn</span>
            </div>
          )}
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-surface-container rounded-3xl overflow-hidden shadow-xl mb-6 border border-[var(--color-surface-container-highest)] relative min-h-[300px]">
        {loading && (
           <div className="absolute inset-0 z-10 bg-surface-container/50 backdrop-blur-sm flex items-center justify-center">
              <ClipLoader color="#FF87BC" size={32} />
           </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left min-w-[1000px]">
            <thead>
              <tr className="bg-surface-container-high/50 border-b border-[var(--color-surface-container-highest)]">
                <th className="p-6 w-12 border-none">
                  <input 
                    type="checkbox" 
                    onChange={toggleSelectAll}
                    checked={items.length > 0 && selectedIds.length === items.length}
                    className="w-4 h-4 rounded border-outline-variant bg-surface-container text-primary focus:ring-primary cursor-pointer accent-primary" 
                  />
                </th>
                <th className="p-6 font-semibold text-xs uppercase tracking-widest text-on-surface-variant">Khách hàng</th>
                <th className="p-6 font-semibold text-xs uppercase tracking-widest text-on-surface-variant">Liên hệ</th>
                <th className="p-6 font-semibold text-xs uppercase tracking-widest text-on-surface-variant">Hoạt động</th>
                <th className="p-6 font-semibold text-xs uppercase tracking-widest text-on-surface-variant text-right">Đã chi tiêu</th>
                <th className="p-6 font-semibold text-xs uppercase tracking-widest text-on-surface-variant">Trạng thái</th>
                <th className="p-6 font-semibold text-xs uppercase tracking-widest text-on-surface-variant text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-surface-container-highest)]">
              {items.map(customer => (
                <tr key={customer.id} className="hover:bg-[var(--color-surface-bright)] transition-colors group">
                  <td className="p-6">
                    <input 
                      type="checkbox" 
                      onChange={() => dispatch(toggleSelectId(customer.id))}
                      checked={selectedIds.includes(customer.id)}
                      className="w-4 h-4 rounded border-outline-variant bg-surface-container text-primary focus:ring-primary cursor-pointer accent-primary" 
                    />
                  </td>
                  <td className="p-6">
                    <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate(`/customers/${customer.id}`)}>
                      <div className="relative flex-shrink-0">
                        <img src={customer.avatarUrl || `https://ui-avatars.com/api/?name=${customer.name}&background=random`} alt={customer.name} className="w-12 h-12 rounded-2xl object-cover" />
                        {customer.isVip && (
                          <div className="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full border-2 border-surface-container"></div>
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-on-surface hover:text-primary transition-colors">{customer.name}</p>
                        {customer.isVip ? (
                          <span className="signature-gradient text-[10px] font-black uppercase px-2 py-0.5 rounded-full text-white">VIP</span>
                        ) : (
                          <span className="bg-secondary/10 text-secondary text-[10px] font-bold uppercase px-2 py-0.5 rounded-full">Thành viên</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <p className="text-sm text-on-surface">{customer.email}</p>
                    <p className="text-xs text-on-surface-variant mt-1">{customer.phone || 'N/A'}</p>
                  </td>
                  <td className="p-6">
                    <div className="flex flex-col">
                      <p className="text-sm font-bold text-on-surface">{customer.totalOrders} Đơn hàng</p>
                      <div className="w-24 h-1 bg-surface-container-highest rounded-full mt-2 overflow-hidden">
                        <div className="signature-gradient h-full" style={{ width: `${Math.min((customer.totalOrders || 0) * 5, 100)}%` }}></div>
                      </div>
                    </div>
                  </td>
                  <td className="p-6 text-right font-mono font-bold text-primary">{formatCurrency(customer.totalSpent || 0)}</td>
                  <td className="p-6">
                    <Badge status={customer.status === 'BANNED' ? 'BANNED' : customer.status} />
                  </td>
                  <td className="p-6 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => navigate(`/customers/${customer.id}`)} className="p-2 hover:bg-surface-container-highest flex-shrink-0 rounded-xl text-on-surface-variant hover:text-primary transition-colors" title="Xem chi tiết">
                        <MdVisibility size={20} />
                      </button>
                      <button onClick={() => handleToggleStatus(customer.id)} className="p-2 hover:bg-surface-container-highest flex-shrink-0 rounded-xl text-on-surface-variant hover:text-warning transition-colors" title={customer.status === 'ACTIVE' ? 'Khóa' : 'Mở khóa'}>
                        <MdSync size={20} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && items.length === 0 && (
                <tr>
                  <td colSpan="7" className="p-10 text-center text-on-surface-variant">Không tìm thấy khách hàng nào.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination - Shared Component */}
      <Pagination
        pagination={pagination}
        searchParams={searchParams}
        updateFilters={updateFilters}
      />

      {/* Floating Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="fixed animate-in slide-in-from-bottom border border-[var(--color-surface-container-highest)] bottom-8 left-1/2 md:left-[calc(50%+128px)] -translate-x-1/2 z-[60]">
          <div className="bg-surface-container-highest/90 glass-panel px-4 md:px-6 py-3 rounded-3xl shadow-2xl flex items-center gap-4 md:gap-8">
            <div className="flex items-center gap-3">
              <div className="bg-primary/20 p-2 rounded-xl">
                <MdCheckCircle className="text-primary size-5" />
              </div>
              <div className="hidden sm:block">
                <p className="text-on-surface font-bold text-sm">Đã chọn {selectedIds.length} Khách hàng</p>
                <p className="text-[10px] text-on-surface-variant uppercase tracking-tighter">Thao tác hàng loạt</p>
              </div>
              <div className="sm:hidden font-bold">Đã chọn {selectedIds.length}</div>
            </div>
            
            <div className="h-8 w-[1px] bg-on-surface-variant/30 hidden md:block"></div>
            
            <div className="flex items-center gap-1 md:gap-3">
              <button 
                onClick={() => {
                   // Loop and block selected logic can be added here
                   toast('Tính năng cập nhật hàng loạt đang phát triển', { icon: '🚧' });
                }}
                className="flex items-center gap-1 md:gap-2 px-3 md:px-4 py-2 hover:bg-white/10 rounded-xl text-xs md:text-sm font-semibold text-on-surface transition-colors whitespace-nowrap">
                <MdSync className="text-[18px] hidden md:inline" /> Đổi trạng thái
              </button>
            </div>
            
            <button 
              onClick={() => dispatch(deselectAll())}
              className="ml-2 md:ml-4 text-on-surface-variant hover:text-on-surface transition-colors p-1 hover:bg-white/10 rounded-full"
            >
              <MdClose size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
