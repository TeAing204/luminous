import React, { useState, useEffect } from 'react';
import inventoryApi from '../api/inventoryApi';
import { MdHistory, MdFilterList, MdSearch } from 'react-icons/md';
import Pagination from '../components/Pagination';
import { ClipLoader } from 'react-spinners';
import toast from 'react-hot-toast';

export default function InventoryLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Pagination
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const size = 15;

  // Filters
  const [filterReason, setFilterReason] = useState('');
  const [filterProductId, setFilterProductId] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        size,
        sortBy: 'createdAt',
        sortDir: 'desc'
      };
      if (filterReason) params.reason = filterReason;
      if (filterProductId) params.productId = filterProductId;

      const res = await inventoryApi.getLogs(params);
      setLogs(res.data.content);
      setTotalPages(res.data.totalPages);
    } catch (error) {
      toast.error('Lỗi khi tải lịch sử kho');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page, filterReason]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(0);
    fetchLogs();
  };

  return (
    <div className="flex flex-col h-full space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-on-surface tracking-tight">Lịch sử Kho</h2>
          <p className="text-sm text-on-surface-variant font-medium mt-1">Theo dõi biến động hàng hóa (Nhập/Xuất)</p>
        </div>
      </div>

      <div className="bg-surface-container-low border border-outline-variant rounded-[1.5rem] p-6 shadow-sm">
        <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-4">
          <div className="relative w-full md:w-64">
            <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-xl" />
            <input 
              type="text" 
              placeholder="Nhập Product ID..." 
              value={filterProductId}
              onChange={(e) => setFilterProductId(e.target.value)}
              className="w-full bg-surface-container border border-outline-variant hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl pl-12 pr-4 py-3 text-sm font-medium outline-none transition-all"
            />
          </div>
          <div className="relative w-full md:w-48">
            <MdFilterList className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-xl" />
            <select
              value={filterReason}
              onChange={(e) => { setFilterReason(e.target.value); setPage(0); }}
              className="w-full bg-surface-container border border-outline-variant hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl pl-12 pr-4 py-3 text-sm font-medium outline-none transition-all appearance-none cursor-pointer"
            >
              <option value="">Tất cả giao dịch</option>
              <option value="IMPORT">Nhập kho (PO)</option>
              <option value="ORDER">Bán hàng (Order)</option>
              <option value="ADJUSTMENT">Điều chỉnh</option>
            </select>
          </div>
          <button type="submit" className="bg-primary text-on-primary font-bold px-6 py-3 rounded-xl hover:bg-primary/90 transition-colors">
            Tìm kiếm
          </button>
        </form>
      </div>

      <div className="bg-surface-container-low border border-outline-variant rounded-[1.5rem] shadow-sm flex-1 overflow-hidden flex flex-col">
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant border-b border-outline-variant/50">Thời gian</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant border-b border-outline-variant/50">Loại GD</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant border-b border-outline-variant/50">Sản phẩm</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant border-b border-outline-variant/50">SKU / Phân loại</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant border-b border-outline-variant/50">Số lượng</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant border-b border-outline-variant/50">Mã tham chiếu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/50 bg-surface">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-20">
                    <ClipLoader color="#FF87BC" size={40} />
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-20 text-on-surface-variant">Không tìm thấy lịch sử nào.</td>
                </tr>
              ) : (
                logs.map(log => (
                  <tr key={log.logId} className="hover:bg-surface-container-lowest transition-colors">
                    <td className="px-6 py-4 text-xs font-medium text-on-surface-variant whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString('vi-VN')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {log.reason === 'IMPORT' && <span className="inline-flex items-center px-2 py-1 rounded bg-success/10 text-success text-[10px] font-bold uppercase tracking-wider">NHẬP KHO</span>}
                      {log.reason === 'ORDER' && <span className="inline-flex items-center px-2 py-1 rounded bg-warning/10 text-warning text-[10px] font-bold uppercase tracking-wider">XUẤT BÁN</span>}
                      {log.reason === 'ADJUSTMENT' && <span className="inline-flex items-center px-2 py-1 rounded bg-info/10 text-info text-[10px] font-bold uppercase tracking-wider">ĐIỀU CHỈNH</span>}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-on-surface max-w-[200px] truncate">
                      {log.productName || 'N/A'} (ID: {log.productId})
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-on-surface-variant">
                      {log.sku || 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-sm font-black ${log.changeQuantity > 0 ? 'text-success' : 'text-error'}`}>
                        {log.changeQuantity > 0 ? '+' : ''}{log.changeQuantity}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-on-surface-variant">
                      {log.referenceId || '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {totalPages > 1 && (
          <div className="p-4 border-t border-outline-variant bg-surface-container-low flex justify-center">
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        )}
      </div>
    </div>
  );
}
