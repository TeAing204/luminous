import React, { useState, useEffect } from 'react';
import { MdSearch } from 'react-icons/md';
import toast from 'react-hot-toast';
import { ClipLoader } from 'react-spinners';
import auditLogApi from '../api/auditLogApi';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [page, setPage] = useState(0);
  const [keyword, setKeyword] = useState('');
  const [searchTimeout, setSearchTimeout] = useState(null);

  useEffect(() => {
    fetchLogs();
  }, [page]);

  const fetchLogs = async (searchKw = keyword) => {
    setLoading(true);
    try {
      const res = await auditLogApi.getAll({ page, size: 20, sortBy: 'createdAt', sortDir: 'desc', keyword: searchKw });
      setLogs(res.data.content);
    } catch (error) {
      toast.error('Lỗi khi tải nhật ký hoạt động');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const val = e.target.value;
    setKeyword(val);
    if (searchTimeout) clearTimeout(searchTimeout);
    setSearchTimeout(setTimeout(() => {
        setPage(0);
        fetchLogs(val);
    }, 500));
  };

  return (
    <div>
      <div className="flex flex-col h-full relative space-y-6 pb-20 mx-auto lg:px-4">

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-extrabold text-on-surface tracking-tight">Audit Logs</h1>
            <p className="text-on-surface-variant font-medium max-w-lg">Giám sát các thao tác cập nhật, xoá dữ liệu trên hệ thống.</p>
          </div>
        </div>

        {/* Tool Bar */}
        <div className="bg-surface-container p-4 rounded-xl flex flex-col md:flex-row gap-4 items-center border border-outline-variant shadow-lg">
          <div className="relative flex-1 w-full max-w-lg">
            <MdSearch size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" />
            <input 
              className="w-full bg-surface-container-low border border-transparent rounded-lg pl-12 pr-4 py-3 focus:ring-2 focus:ring-primary/30 text-on-surface placeholder:text-outline text-sm outline-none transition-all" 
              placeholder="Tìm kiếm theo email, entity..." 
              type="text"
              value={keyword}
              onChange={handleSearch}
            />
          </div>
        </div>

        {/* Table Container */}
        <div className="bg-surface-container rounded-xl overflow-hidden shadow-2xl border border-outline-variant">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-surface-container-high/60 border-b border-outline-variant">
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Thời gian</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Thành viên (Email)</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Hành động</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Đối tượng (Entity)</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Entity ID</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="text-center py-16">
                      <ClipLoader color="#FF87BC" size={32} />
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-16 text-on-surface-variant text-sm font-medium">
                      Chưa có nhật ký hoạt động nào.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-surface-container-highest/50 transition-colors">
                      <td className="px-6 py-5 text-sm font-medium">{new Date(log.createdAt).toLocaleString('vi-VN')}</td>
                      <td className="px-6 py-5 text-sm text-primary font-bold">{log.userEmail}</td>
                      <td className="px-6 py-5">
                        {log.action === 'CREATE' && <span className="bg-success/10 text-success text-[11px] font-bold px-2 py-1 rounded">CREATE</span>}
                        {log.action === 'UPDATE' && <span className="bg-warning/10 text-warning text-[11px] font-bold px-2 py-1 rounded">UPDATE</span>}
                        {log.action === 'DELETE' && <span className="bg-error/10 text-error text-[11px] font-bold px-2 py-1 rounded">DELETE</span>}
                        {log.action === 'SOFT_DELETE' && <span className="bg-error/10 text-error text-[11px] font-bold px-2 py-1 rounded">SOFT_DELETE</span>}
                        {!['CREATE', 'UPDATE', 'DELETE', 'SOFT_DELETE'].includes(log.action) && <span className="bg-outline/10 text-outline text-[11px] font-bold px-2 py-1 rounded">{log.action}</span>}
                      </td>
                      <td className="px-6 py-5 text-sm font-mono">{log.entityName}</td>
                      <td className="px-6 py-5 text-sm">{log.entityId || 'N/A'}</td>
                      <td className="px-6 py-5 text-xs text-on-surface-variant">{log.details}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
