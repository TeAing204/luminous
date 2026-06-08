import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  MdSearch, MdAdd, MdEdit, MdDelete, MdClose, MdPhone, MdEmail, MdLocationOn
} from 'react-icons/md';
import { fetchSuppliers, createSupplier, updateSupplier, deleteSupplier } from '../store/slices/supplierSlice';
import toast from 'react-hot-toast';
import { ClipLoader } from 'react-spinners';
import useSupplierFilter from '../hooks/useSupplierFilter';
import Pagination from '../components/Pagination';

export default function Suppliers() {
  const dispatch = useDispatch();
  const { items: suppliers, pagination, loading } = useSelector((state) => state.suppliers);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', address: '', isActive: true });
  
  const { params, searchParams, updateFilters, clearFilters } = useSupplierFilter();
  const [localSearch, setLocalSearch] = useState(params.keyword || '');
  const [searchTimeout, setSearchTimeout] = useState(null);

  useEffect(() => {
    dispatch(fetchSuppliers(params));
  }, [dispatch, params]);

  // Sync keyword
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

  const handleOpenCreate = () => {
    setEditingSupplier(null);
    setFormData({ name: '', email: '', phone: '', address: '', isActive: true });
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (supplier) => {
    setEditingSupplier(supplier);
    setFormData({ 
        name: supplier.name, 
        email: supplier.email || '', 
        phone: supplier.phone || '',
        address: supplier.address || '',
        isActive: supplier.isActive 
    });
    setIsDrawerOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error('Tên nhà cung cấp không được để trống!');
      return;
    }

    let result;
    if (editingSupplier) {
      result = await dispatch(updateSupplier({ id: editingSupplier.id, data: formData }));
      if (updateSupplier.fulfilled.match(result)) {
        toast.success('Cập nhật nhà cung cấp thành công!');
      }
    } else {
      result = await dispatch(createSupplier(formData));
      if (createSupplier.fulfilled.match(result)) {
        toast.success('Thêm nhà cung cấp thành công!');
      }
    }

    if (result?.meta?.requestStatus === 'fulfilled') {
      setIsDrawerOpen(false);
      dispatch(fetchSuppliers(params));
    } else {
      toast.error(result?.payload || 'Thao tác thất bại!');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xoá nhà cung cấp này?')) return;

    const result = await dispatch(deleteSupplier(id));
    if (deleteSupplier.fulfilled.match(result)) {
      toast.success('Xoá nhà cung cấp thành công!');
      dispatch(fetchSuppliers(params));
    } else {
      toast.error(result.payload || 'Không thể xoá nhà cung cấp!');
    }
  };

  return (
    <div >
      <div className="flex flex-col h-full relative space-y-6 pb-20 mx-auto lg:px-4">

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-extrabold text-on-surface tracking-tight">Nhà cung cấp</h1>
            <p className="text-on-surface-variant font-medium max-w-lg">Quản lý các nhà cung cấp, đối tác nhập hàng của hệ thống.</p>
          </div>
          <button 
            onClick={handleOpenCreate}
            className="bg-gradient-to-br from-primary to-secondary text-on-primary-fixed font-bold px-8 py-3.5 rounded-xl flex items-center gap-2 hover:scale-[1.02] active:scale-95 transition-transform shadow-xl shadow-primary/20 border border-primary/30"
          >
            <MdAdd size={20} />
            Thêm nhà cung cấp
          </button>
        </div>

        {/* Tool Bar */}
        <div className="bg-surface-container p-4 rounded-xl flex flex-col md:flex-row gap-4 items-center border border-outline-variant shadow-lg">
          <div className="relative flex-1 w-full max-w-lg">
            <MdSearch size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" />
            <input 
              className="w-full bg-surface-container-low border border-transparent rounded-lg pl-12 pr-4 py-3 focus:ring-2 focus:ring-primary/30 text-on-surface placeholder:text-outline text-sm outline-none transition-all" 
              placeholder="Tìm kiếm theo tên nhà cung cấp..." 
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <select className="bg-surface-container-low border border-transparent hover:border-outline-variant rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/30 text-on-surface text-sm outline-none cursor-pointer min-w-[140px]" value={params.sortDir || 'desc'} onChange={e => updateFilters({ sortDir: e.target.value })}>
              <option value="desc">Mới nhất</option>
              <option value="asc">Cũ nhất</option>
            </select>
            
            {(params.keyword || params.sortDir === 'asc') && (
              <button onClick={() => { clearFilters(); setLocalSearch(''); }} className="px-4 py-3 bg-error/10 border border-error/20 text-error font-bold hover:bg-error/20 rounded-lg text-sm transition-colors whitespace-nowrap">
                Xóa lọc
              </button>
            )}
          </div>
        </div>

        {/* Table Container */}
        <div className="bg-surface-container rounded-xl overflow-hidden shadow-2xl border border-outline-variant">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-surface-container-high/60 border-b border-outline-variant">
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Tên nhà cung cấp</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Liên hệ</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Trạng thái</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Địa chỉ</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="text-center py-16">
                      <ClipLoader color="#FF87BC" size={32} />
                      <p className="text-on-surface-variant text-sm mt-3">Đang tải dữ liệu...</p>
                    </td>
                  </tr>
                ) : suppliers.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-16 text-on-surface-variant text-sm font-medium">
                      {params.keyword ? 'Không tìm thấy nhà cung cấp nào.' : 'Chưa có nhà cung cấp nào. Hãy tạo mới!'}
                    </td>
                  </tr>
                ) : (
                  suppliers.map((supplier) => (
                    <tr key={supplier.id} className="hover:bg-surface-container-highest/50 transition-colors group">
                      <td className="px-6 py-5">
                        <div className="font-black text-sm text-on-surface group-hover:text-primary transition-colors">{supplier.name}</div>
                      </td>
                      <td className="px-6 py-5 space-y-1">
                        <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                            <MdPhone className="text-outline" /> {supplier.phone || 'N/A'}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                            <MdEmail className="text-outline" /> {supplier.email || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        {supplier.isActive ? (
                            <span className="bg-success/10 text-success text-[11px] font-bold px-2.5 py-1 rounded-full border border-success/20">Đang hoạt động</span>
                        ) : (
                            <span className="bg-error/10 text-error text-[11px] font-bold px-2.5 py-1 rounded-full border border-error/20">Ngừng giao dịch</span>
                        )}
                      </td>
                      <td className="px-6 py-5">
                        <span className="text-xs text-on-surface-variant truncate block max-w-[200px]" title={supplier.address}>
                            {supplier.address || '—'}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleOpenEdit(supplier)} className="p-2 hover:bg-surface-container-low rounded-lg text-on-surface-variant hover:text-primary transition-all shadow-sm">
                            <MdEdit size={20} />
                          </button>
                          <button onClick={() => handleDelete(supplier.id)} className="p-2 hover:bg-error/10 rounded-lg text-on-surface-variant hover:text-error transition-all shadow-sm border border-transparent hover:border-error/20">
                            <MdDelete size={20} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        <Pagination
          pagination={pagination}
          searchParams={searchParams}
          updateFilters={updateFilters}
        />
      </div>

      {/* Right-side Drawer Form */}
      <div className={`fixed inset-0 z-[100] transition-all duration-500 flex justify-end ${isDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsDrawerOpen(false)}></div>
        
        <div className={`w-full max-w-lg bg-surface-container-low h-full flex flex-col shadow-[-12px_0_64px_-4px_rgba(0,0,0,0.6)] transform transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] relative z-10 ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          
          <div className="p-8 bg-surface-container/50 backdrop-blur-xl flex items-center justify-between border-b border-outline-variant">
            <div>
              <h2 className="text-2xl font-black text-on-surface tracking-tight">
                {editingSupplier ? 'Sửa nhà cung cấp' : 'Thêm nhà cung cấp mới'}
              </h2>
            </div>
            <button onClick={() => setIsDrawerOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-bright text-on-surface-variant hover:text-on-surface transition-all border border-outline-variant">
              <MdClose size={20} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-8 space-y-6 hide-scrollbar">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary">Tên nhà cung cấp *</label>
              <input 
                className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-primary/40 text-sm font-bold text-on-surface outline-none transition-all placeholder:text-outline/50" 
                placeholder="VD: Cty TNHH ABC..." 
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Điện thoại</label>
                    <input 
                        className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-primary/40 text-sm font-medium text-on-surface outline-none transition-all placeholder:text-outline/50" 
                        placeholder="VD: 0987654321" 
                        type="text"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Email</label>
                    <input 
                        className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-primary/40 text-sm font-medium text-on-surface outline-none transition-all placeholder:text-outline/50" 
                        placeholder="VD: contact@abc.com" 
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Địa chỉ</label>
              <textarea 
                className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-xl px-4 py-4 focus:ring-2 focus:ring-primary/40 text-sm font-medium text-on-surface outline-none transition-all placeholder:text-outline/50 resize-none leading-relaxed" 
                placeholder="Số nhà, đường, quận/huyện..." 
                rows="3"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              ></textarea>
            </div>
            <div className="flex items-center gap-3 pt-4 border-t border-outline-variant">
              <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Trạng thái hoạt động</label>
              <div 
                className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${formData.isActive ? 'bg-primary' : 'bg-surface-container-highest'}`}
                onClick={() => setFormData({ ...formData, isActive: !formData.isActive })}
              >
                <div className={`w-4 h-4 bg-on-primary rounded-full shadow-md transform transition-transform ${formData.isActive ? 'translate-x-6' : 'translate-x-0 bg-outline'}`} />
              </div>
            </div>
          </div>
          
          <div className="p-6 border-t border-outline-variant bg-surface-container/80 backdrop-blur-xl flex items-center gap-4">
            <button onClick={() => setIsDrawerOpen(false)} className="flex-1 bg-surface-container border border-outline-variant text-on-surface text-sm font-bold py-3.5 rounded-xl hover:bg-surface-bright transition-colors active:scale-95">
              Huỷ
            </button>
            <button onClick={handleSubmit} className="flex-1 bg-gradient-to-r from-primary to-secondary text-on-primary-fixed text-sm font-black py-3.5 rounded-xl shadow-xl shadow-primary/20 hover:scale-[1.02] transition-transform active:scale-95 border border-primary/30">
              {editingSupplier ? 'Lưu thay đổi' : 'Tạo mới'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
