import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  MdSearch, MdAdd, MdEdit, MdDelete,
  MdClose, MdLock
} from 'react-icons/md';
import { fetchBrands, createBrand, updateBrand, deleteBrand } from '../store/slices/brandSlice';
import toast from 'react-hot-toast';
import { ClipLoader } from 'react-spinners';
import useBrandFilter from '../hooks/useBrandFilter';
import Pagination from '../components/Pagination';

export default function Brands() {
  const dispatch = useDispatch();
  const { items: brands, pagination, loading } = useSelector((state) => state.brands);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', logoUrl: '' });
  
  const { params, searchParams, updateFilters, clearFilters } = useBrandFilter();
  const [localSearch, setLocalSearch] = useState(params.keyword || '');
  const [searchTimeout, setSearchTimeout] = useState(null);

  useEffect(() => {
    dispatch(fetchBrands(params));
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
    setEditingBrand(null);
    setFormData({ name: '', description: '', logoUrl: '' });
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (brand) => {
    setEditingBrand(brand);
    setFormData({ name: brand.name, description: brand.description || '', logoUrl: brand.logoUrl || '' });
    setIsDrawerOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error('Tên thương hiệu không được để trống!');
      return;
    }

    const data = {
      name: formData.name,
      description: formData.description,
      logoUrl: formData.logoUrl,
    };

    let result;
    if (editingBrand) {
      result = await dispatch(updateBrand({ id: editingBrand.brandId, data }));
      if (updateBrand.fulfilled.match(result)) {
        toast.success('Cập nhật thương hiệu thành công!');
      }
    } else {
      result = await dispatch(createBrand(data));
      if (createBrand.fulfilled.match(result)) {
        toast.success('Tạo thương hiệu thành công!');
      }
    }

    if (result.meta.requestStatus === 'fulfilled') {
      setIsDrawerOpen(false);
      dispatch(fetchBrands());
    } else {
      toast.error(result.payload || 'Thao tác thất bại!');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xoá thương hiệu này?')) return;

    const result = await dispatch(deleteBrand(id));
    if (deleteBrand.fulfilled.match(result)) {
      toast.success('Xoá thương hiệu thành công!');
    } else {
      toast.error(result.payload || 'Không thể xoá thương hiệu!');
    }
  };

  const generateSlug = (name) => {
    return name.toLowerCase()
      .replace(/[àáạảãâầấậẩẫăằắặẳẵ]/g, 'a')
      .replace(/[èéẹẻẽêềếệểễ]/g, 'e')
      .replace(/[ìíịỉĩ]/g, 'i')
      .replace(/[òóọỏõôồốộổỗơờớợởỡ]/g, 'o')
      .replace(/[ùúụủũưừứựửữ]/g, 'u')
      .replace(/[ỳýỵỷỹ]/g, 'y')
      .replace(/[đ]/g, 'd')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/[\s]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  };

  const filteredBrands = React.useMemo(() => {
    let result = [...(brands || [])];
    if (params.keyword) {
      const k = params.keyword.toLowerCase();
      result = result.filter(brand => 
        brand.name.toLowerCase().includes(k) ||
        brand.slug?.toLowerCase().includes(k)
      );
    }
    return result;
  }, [brands, params.keyword]);

  return (
    <div >
      <div className="flex flex-col h-full relative space-y-6 pb-20 mx-auto lg:px-4">

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-extrabold text-on-surface tracking-tight">Thương hiệu</h1>
            <p className="text-on-surface-variant font-medium max-w-lg">Quản lý thương hiệu mỹ phẩm, cập nhật thông tin và theo dõi số lượng sản phẩm.</p>
          </div>
          <button 
            onClick={handleOpenCreate}
            className="bg-gradient-to-br from-primary to-secondary text-on-primary-fixed font-bold px-8 py-3.5 rounded-xl flex items-center gap-2 hover:scale-[1.02] active:scale-95 transition-transform shadow-xl shadow-primary/20 border border-primary/30"
          >
            <MdAdd size={20} />
            Thêm thương hiệu
          </button>
        </div>

        {/* Tool Bar */}
        <div className="bg-surface-container p-4 rounded-xl flex flex-col md:flex-row gap-4 items-center border border-outline-variant shadow-lg">
          <div className="relative flex-1 w-full max-w-lg">
            <MdSearch size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" />
            <input 
              className="w-full bg-surface-container-low border border-transparent rounded-lg pl-12 pr-4 py-3 focus:ring-2 focus:ring-primary/30 text-on-surface placeholder:text-outline text-sm outline-none transition-all" 
              placeholder="Tìm kiếm theo tên hoặc slug..." 
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <select className="bg-surface-container-low border border-transparent hover:border-outline-variant rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/30 text-on-surface text-sm outline-none cursor-pointer min-w-[140px]" value={params.sortDir || 'asc'} onChange={e => updateFilters({ sortDir: e.target.value })}>
              <option value="asc">Tên (A-Z)</option>
              <option value="desc">Tên (Z-A)</option>
            </select>
            
            {(params.keyword || params.sortDir === 'desc') && (
              <button onClick={() => { clearFilters(); setLocalSearch(''); }} className="px-4 py-3 bg-error/10 border border-error/20 text-error font-bold hover:bg-error/20 rounded-lg text-sm transition-colors whitespace-nowrap">
                Xóa lọc
              </button>
            )}
          </div>
        </div>

        {/* Table Container */}
        <div className="bg-surface-container rounded-xl overflow-hidden shadow-2xl border border-outline-variant">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-surface-container-high/60 border-b border-outline-variant">
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Thương hiệu</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Slug</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Sản phẩm</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Mô tả</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="text-center py-16">
                      <ClipLoader color="#FF87BC" size={32} />
                      <p className="text-on-surface-variant text-sm mt-3">Đang tải thương hiệu...</p>
                    </td>
                  </tr>
                ) : filteredBrands.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-16 text-on-surface-variant text-sm font-medium">
                      {params.keyword ? 'Không tìm thấy thương hiệu nào.' : 'Chưa có thương hiệu nào. Hãy tạo thương hiệu đầu tiên!'}
                    </td>
                  </tr>
                ) : (
                  filteredBrands.map((brand) => (
                    <tr key={brand.brandId} className="hover:bg-surface-container-highest/50 transition-colors group">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-surface-container-low p-1.5 flex items-center justify-center border border-outline-variant shadow-sm">
                            {brand.logoUrl ? (
                              <img className="w-full h-full rounded-full object-cover" src={brand.logoUrl} alt={brand.name} />
                            ) : (
                              <span className="text-lg font-black text-primary">{brand.name.charAt(0)}</span>
                            )}
                          </div>
                          <div className="font-black text-sm text-on-surface group-hover:text-primary transition-colors">{brand.name}</div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className="bg-surface-container-lowest text-secondary text-[11px] tracking-wide font-mono px-2.5 py-1.5 rounded-lg border border-secondary/20">{brand.slug}</span>
                      </td>
                      <td className="px-6 py-5">
                        <span className="text-sm font-bold text-on-surface">{brand.productCount || 0}</span>
                      </td>
                      <td className="px-6 py-5">
                        <span className="text-xs text-on-surface-variant truncate block max-w-[200px]">{brand.description || '—'}</span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleOpenEdit(brand)} className="p-2 hover:bg-surface-container-low rounded-lg text-on-surface-variant hover:text-primary transition-all shadow-sm">
                            <MdEdit size={20} />
                          </button>
                          <button onClick={() => handleDelete(brand.brandId)} className="p-2 hover:bg-error/10 rounded-lg text-on-surface-variant hover:text-error transition-all shadow-sm border border-transparent hover:border-error/20">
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

          {/* Pagination */}
        </div>
        <Pagination
          pagination={pagination}
          searchParams={searchParams}
          updateFilters={updateFilters}
        />
      </div>
      {/* Header Section */}

      {/* Right-side Drawer Form */}
      <div className={`fixed inset-0 z-[100] transition-all duration-500 flex justify-end ${isDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsDrawerOpen(false)}></div>
        
        <div className={`w-full max-w-lg bg-surface-container-low h-full flex flex-col shadow-[-12px_0_64px_-4px_rgba(0,0,0,0.6)] transform transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] relative z-10 ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          
          <div className="p-8 bg-surface-container/50 backdrop-blur-xl flex items-center justify-between border-b border-outline-variant">
            <div>
              <h2 className="text-2xl font-black text-on-surface tracking-tight">
                {editingBrand ? 'Chỉnh sửa thương hiệu' : 'Thêm thương hiệu mới'}
              </h2>
              <p className="text-xs font-medium text-on-surface-variant mt-1">
                {editingBrand ? 'Cập nhật thông tin thương hiệu' : 'Tạo thương hiệu mỹ phẩm mới'}
              </p>
            </div>
            <button onClick={() => setIsDrawerOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-bright text-on-surface-variant hover:text-on-surface transition-all border border-outline-variant">
              <MdClose size={20} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-8 space-y-8 hide-scrollbar">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary">Tên thương hiệu</label>
              <input 
                className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-primary/40 text-sm font-bold text-on-surface outline-none transition-all placeholder:text-outline/50" 
                placeholder="VD: L'Oréal Paris, Maybelline..." 
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Slug (tự động)</label>
              <div className="relative">
                <input className="w-full bg-surface-container-highest/30 border border-transparent rounded-xl px-4 py-3.5 text-on-surface-variant/60 font-mono tracking-wider text-sm cursor-not-allowed outline-none" disabled type="text" value={generateSlug(formData.name)} />
                <MdLock className="absolute right-4 top-1/2 -translate-y-1/2 text-outline" size={16} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Logo URL</label>
              <input 
                className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-primary/40 text-sm font-bold text-on-surface outline-none transition-all placeholder:text-outline/50" 
                placeholder="https://logo-url.com/image.png" 
                type="url"
                value={formData.logoUrl}
                onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Mô tả</label>
              <textarea 
                className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-xl px-4 py-4 focus:ring-2 focus:ring-primary/40 text-sm font-medium text-on-surface outline-none transition-all placeholder:text-outline/50 resize-none leading-relaxed" 
                placeholder="Giới thiệu ngắn về thương hiệu..." 
                rows="4"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              ></textarea>
            </div>
          </div>
          
          <div className="p-6 border-t border-outline-variant bg-surface-container/80 backdrop-blur-xl flex items-center gap-4">
            <button onClick={() => setIsDrawerOpen(false)} className="flex-1 bg-surface-container border border-outline-variant text-on-surface text-sm font-bold py-3.5 rounded-xl hover:bg-surface-bright transition-colors active:scale-95">
              Huỷ
            </button>
            <button onClick={handleSubmit} className="flex-1 bg-gradient-to-r from-primary to-secondary text-on-primary-fixed text-sm font-black py-3.5 rounded-xl shadow-xl shadow-primary/20 hover:scale-[1.02] transition-transform active:scale-95 border border-primary/30">
              {editingBrand ? 'Lưu thay đổi' : 'Tạo thương hiệu'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
