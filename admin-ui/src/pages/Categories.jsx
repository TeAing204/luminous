import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  MdAdd, MdKeyboardArrowDown, MdEdit, MdDelete,
  MdChevronLeft, MdChevronRight, MdClose,
  MdLock, MdUnfoldMore, MdSearch
} from 'react-icons/md';
import { fetchCategories, fetchCategoryTree, createCategory, updateCategory, deleteCategory } from '../store/slices/categorySlice';
import toast from 'react-hot-toast';
import { ClipLoader } from 'react-spinners';
import useCategoryFilter from '../hooks/useCategoryFilter';
import Pagination from '../components/Pagination';

export default function Categories() {
  const dispatch = useDispatch();
  const { items: categories, tree, pagination, loading } = useSelector((state) => state.categories);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({ name: '', parentId: '' });
  const [expandedIds, setExpandedIds] = useState(new Set());

  const { params, updateFilters, clearFilters } = useCategoryFilter();
  const [localSearch, setLocalSearch] = useState(params.keyword || '');
  const [searchTimeout, setSearchTimeout] = useState(null);

  useEffect(() => {
    dispatch(fetchCategories(params));
    dispatch(fetchCategoryTree());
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

  const isFlatView = params.keyword || params.sortDir === 'desc';

  const displayCategories = React.useMemo(() => {
    if (!isFlatView) return tree;

    // Lọc trên danh sách phẳng
    let result = [...categories];
    if (params.keyword) {
      const k = params.keyword.toLowerCase();
      result = result.filter(cat => 
        cat.name.toLowerCase().includes(k) ||
        cat.slug?.toLowerCase().includes(k)
      );
    }
    return result;
  }, [tree, categories, params.keyword, isFlatView]);

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setFormData({ name: '', parentId: '' });
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (category) => {
    setEditingCategory(category);
    setFormData({ name: category.name, parentId: category.parentId || '' });
    setIsDrawerOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error('Tên danh mục không được để trống!');
      return;
    }

    const data = {
      name: formData.name,
      parentId: formData.parentId || null,
    };

    let result;
    if (editingCategory) {
      result = await dispatch(updateCategory({ id: editingCategory.categoryId, data }));
      if (updateCategory.fulfilled.match(result)) {
        toast.success('Cập nhật danh mục thành công!');
      }
    } else {
      result = await dispatch(createCategory(data));
      if (createCategory.fulfilled.match(result)) {
        toast.success('Tạo danh mục thành công!');
      }
    }

    if (result.meta.requestStatus === 'fulfilled') {
      setIsDrawerOpen(false);
      dispatch(fetchCategories());
      dispatch(fetchCategoryTree());
    } else {
      toast.error(result.payload || 'Thao tác thất bại!');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xoá danh mục này?')) return;

    const result = await dispatch(deleteCategory(id));
    if (deleteCategory.fulfilled.match(result)) {
      toast.success('Xoá danh mục thành công!');
      dispatch(fetchCategories());
      dispatch(fetchCategoryTree());
    } else {
      toast.error(result.payload || 'Không thể xoá danh mục!');
    }
  };

  const toggleExpand = (id) => {
    const newSet = new Set(expandedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setExpandedIds(newSet);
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

  // Render bảng đệ quy (cha - con)
  const renderCategoryRow = (category, level = 0) => {
    const hasChildren = category.children && category.children.length > 0;
    const isExpanded = expandedIds.has(category.categoryId);
    const isChild = level > 0;

    return (
      <React.Fragment key={category.categoryId}>
        <tr className={`hover:bg-surface-bright/50 transition-colors group ${isChild ? 'bg-surface-container-low/30' : ''}`}>
          <td className="px-8 py-5" style={{ paddingLeft: `${32 + level * 32}px` }}>
            <div className="flex items-center gap-4">
              {hasChildren ? (
                <button onClick={() => toggleExpand(category.categoryId)} className="text-primary hover:bg-primary/10 rounded-full p-1 transition-colors">
                  <MdKeyboardArrowDown size={20} className={`transform transition-transform ${isExpanded ? '' : '-rotate-90'}`} />
                </button>
              ) : (
                <div className="w-7" />
              )}
              {isChild && (
                <div className="w-4 h-8 border-l-2 border-b-2 border-outline-variant/30 rounded-bl-xl -mt-6"></div>
              )}
              <span className={`font-bold ${isChild ? 'text-on-surface-variant' : 'text-on-surface'}`}>{category.name}</span>
            </div>
          </td>
          <td className="px-6 py-5">
            <span className="font-mono text-xs text-on-surface-variant bg-surface-container-lowest/30 rounded px-2 py-1">{category.slug}</span>
          </td>
          <td className="px-6 py-5">
            {category.parentName && (
              <span className="text-xs font-bold text-secondary">{category.parentName}</span>
            )}
            {!category.parentName && <span className="text-xs text-on-surface-variant">—</span>}
          </td>
          <td className="px-8 py-5 text-right">
            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => handleOpenEdit(category)} className="p-2 hover:bg-surface-container-highest rounded-lg hover:text-primary transition-colors text-on-surface-variant">
                <MdEdit size={20} />
              </button>
              <button onClick={() => handleDelete(category.categoryId)} className="p-2 hover:bg-error/10 rounded-lg text-on-surface-variant hover:text-error transition-all">
                <MdDelete size={20} />
              </button>
            </div>
          </td>
        </tr>
        {hasChildren && isExpanded && category.children.map((child) => renderCategoryRow(child, level + 1))}
      </React.Fragment>
    );
  };

  return (
    <div className="flex flex-col h-full relative space-y-10 pb-20 mx-auto">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 px-4">
        <div>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-on-surface">Quản lý <span className="text-primary">Danh mục</span></h2>
          <p className="text-on-surface-variant font-medium mt-2 max-w-md">Quản lý và sắp xếp danh mục sản phẩm với cấu trúc cha-con linh hoạt.</p>
        </div>
        <button 
          onClick={handleOpenCreate}
          className="bg-gradient-to-br from-primary to-secondary text-on-primary-fixed font-bold px-6 py-3 rounded-xl flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-primary/20 border border-primary/30"
        >
          <MdAdd size={20} />
          Thêm danh mục
        </button>
      </div>

      {/* Tool Bar */}
      <div className="bg-surface-container p-4 rounded-xl mx-4 flex flex-col md:flex-row gap-4 items-center border border-outline-variant shadow-lg">
        <div className="relative flex-1 w-full max-w-lg">
          <MdSearch size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" />
          <input 
            className="w-full bg-surface-container-low border border-transparent rounded-lg pl-12 pr-4 py-3 focus:ring-2 focus:ring-primary/30 text-on-surface placeholder:text-outline text-sm outline-none transition-all" 
            placeholder="Tìm kiếm danh mục..." 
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
              Xóa Lọc
            </button>
          )}
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-surface-container rounded-[1.5rem] overflow-hidden shadow-2xl border border-outline-variant mx-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-surface-container-high text-on-surface-variant text-[11px] uppercase tracking-widest font-bold border-b border-outline-variant">
                <th className="px-8 py-5">Tên danh mục</th>
                <th className="px-6 py-5">Slug</th>
                <th className="px-6 py-5">Danh mục cha</th>
                <th className="px-8 py-5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {loading ? (
                <tr>
                  <td colSpan="4" className="text-center py-16">
                    <ClipLoader color="#FF87BC" size={32} />
                    <p className="text-on-surface-variant text-sm mt-3">Đang tải danh mục...</p>
                  </td>
                </tr>
              ) : displayCategories.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-16 text-on-surface-variant text-sm font-medium">
                    {params.keyword ? 'Không tìm thấy danh mục nào.' : 'Chưa có danh mục nào. Hãy tạo danh mục đầu tiên!'}
                  </td>
                </tr>
              ) : (
                displayCategories.map((cat) => renderCategoryRow(cat))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination - ONLY in Flat View */}
        {isFlatView && (
          <Pagination
            pagination={pagination}
            searchParams={searchParams}
            updateFilters={updateFilters}
          />
        )}

        {/* Info - Flow view */}
        {!isFlatView && tree.length > 0 && (
          <div className="p-6 bg-surface-container-low/50 border-t border-outline-variant flex justify-between items-center">
            <p className="text-[11px] font-black uppercase tracking-widest text-on-surface-variant">
              Hiển thị <span className="text-on-surface">{tree.length}</span> danh mục gốc
            </p>
          </div>
        )}
      </div>

      {/* Slide-in Drawer */}
      <div className={`fixed inset-0 z-[100] transition-all duration-500 flex justify-end ${isDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsDrawerOpen(false)}></div>
        
        <div className={`absolute right-0 top-0 h-full w-full max-w-[480px] bg-surface-container-low shadow-[-20px_0_60px_-15px_rgba(0,0,0,0.5)] flex flex-col transform transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="p-8 flex items-center justify-between border-b border-outline-variant bg-surface-container/50 backdrop-blur-xl">
            <div>
              <h3 className="text-2xl font-black text-on-surface tracking-tight">
                {editingCategory ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}
              </h3>
              <p className="text-xs font-medium text-on-surface-variant mt-1">
                {editingCategory ? 'Cập nhật thông tin danh mục' : 'Tạo danh mục sản phẩm mới'}
              </p>
            </div>
            <button onClick={() => setIsDrawerOpen(false)} className="w-10 h-10 rounded-full hover:bg-surface-bright flex items-center justify-center transition-colors border border-outline-variant">
              <MdClose className="text-on-surface-variant hover:text-on-surface" size={20} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-8 space-y-8 hide-scrollbar">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest font-black text-primary">Tên danh mục</label>
              <input 
                className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-xl p-3.5 text-sm font-bold text-on-surface focus:ring-2 focus:ring-primary/40 transition-all outline-none" 
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Nhập tên danh mục..."
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest font-black text-on-surface-variant">Slug (tự động)</label>
              <div className="relative">
                <input 
                  className="w-full bg-surface-container-highest/20 border border-transparent rounded-xl p-3.5 text-sm font-mono tracking-wider text-on-surface-variant/60 cursor-not-allowed outline-none" 
                  disabled 
                  type="text" 
                  value={generateSlug(formData.name)} 
                />
                <MdLock className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest font-black text-on-surface-variant">Danh mục cha</label>
              <div className="relative group">
                <select 
                  className="w-full appearance-none bg-surface-container border border-transparent hover:border-outline-variant rounded-xl p-3.5 text-sm font-semibold text-on-surface focus:ring-2 focus:ring-primary/40 transition-all outline-none cursor-pointer"
                  value={formData.parentId}
                  onChange={(e) => setFormData({ ...formData, parentId: e.target.value })}
                >
                  <option value="">Root Level (Không có cha)</option>
                  {categories
                    .filter(c => !editingCategory || c.categoryId !== editingCategory.categoryId)
                    .map(cat => (
                      <option key={cat.categoryId} value={cat.categoryId}>
                        {cat.parentName ? `-- ${cat.name}` : cat.name}
                      </option>
                    ))
                  }
                </select>
                <MdUnfoldMore className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant" size={20} />
              </div>
            </div>
          </div>

          <div className="p-6 border-t border-outline-variant bg-surface-container/80 backdrop-blur-xl flex gap-4">
            <button onClick={() => setIsDrawerOpen(false)} className="flex-1 bg-surface-container border border-outline-variant text-on-surface font-bold py-3.5 rounded-xl hover:bg-surface-bright transition-colors active:scale-95 text-sm">
              Huỷ
            </button>
            <button onClick={handleSubmit} className="flex-1 bg-gradient-to-r from-primary to-secondary text-on-primary-fixed font-black py-3.5 rounded-xl shadow-xl shadow-primary/20 active:scale-95 transition-all text-sm border border-primary/30">
              {editingCategory ? 'Lưu thay đổi' : 'Tạo danh mục'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
