import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  MdSearch, MdAdd, MdEdit, MdDelete, MdRestoreFromTrash,
  MdChevronLeft, MdChevronRight, MdDeleteSweep,
  MdFilterList, MdDeleteForever, MdCheckBox, MdCheckBoxOutlineBlank,
  MdIndeterminateCheckBox, MdGridView, MdFormatListBulleted, MdVisibility
} from 'react-icons/md';
import {
  fetchProducts, softDeleteProduct, batchDeleteProducts,
  fetchTrashProducts, restoreProduct, batchRestoreProducts, permanentDeleteProduct,
  toggleSelectId, selectAll, deselectAll, setViewMode
} from '../store/slices/productSlice';
import { fetchCategories } from '../store/slices/categorySlice';
import { fetchBrands } from '../store/slices/brandSlice';
import toast from 'react-hot-toast';
import { ClipLoader } from 'react-spinners';
import useProductFilter from '../hooks/useProductFilter';
import Pagination from '../components/Pagination';

export default function Products() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, trashItems, loading, pagination, trashPagination, selectedIds, viewMode } = useSelector(s => s.products);
  const { items: categories } = useSelector(s => s.categories);
  const { items: brands } = useSelector(s => s.brands);

  const [layoutMode, setLayoutMode] = useState('list'); // 'list' | 'grid'
  
  // Custom Hook for URL Params
  const { params, searchParams, updateFilters, clearFilters } = useProductFilter();
  const [localSearch, setLocalSearch] = useState(params.keyword || '');
  const [searchTimeout, setSearchTimeout] = useState(null);

  // Initialize Data
  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchBrands());
  }, [dispatch]);

  // Main Fetch Effect (Reacts to URL params & viewMode)
  useEffect(() => {
    if (viewMode === 'trash') {
      dispatch(fetchTrashProducts({ pageNumber: params.pageNumber, pageSize: params.pageSize }));
    } else {
      dispatch(fetchProducts(params));
    }
  }, [dispatch, viewMode, params]);

  // Handle local keyword typing -> URL Sync
  useEffect(() => {
    if (searchTimeout) clearTimeout(searchTimeout);
    const timeout = setTimeout(() => {
      // Only update if it actually differs from what's in params
      if (localSearch !== (params.keyword || '')) {
         updateFilters({ keyword: localSearch || null });
      }
    }, 500);
    setSearchTimeout(timeout);
    return () => clearTimeout(timeout);
  }, [localSearch]);

  const currentItems = viewMode === 'trash' ? trashItems : items;
  const currentPag = viewMode === 'trash' ? trashPagination : pagination;

  const handlePageChange = (newPage) => {
    updateFilters({ pageNumber: newPage + 1 });
  };

  const handleSoftDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn chuyển sản phẩm này vào thùng rác?')) return;
    const r = await dispatch(softDeleteProduct(id));
    if (softDeleteProduct.fulfilled.match(r)) {
      toast.success('Đã chuyển vào thùng rác!');
      reloadList();
    } else toast.error(r.payload || 'Thao tác thất bại!');
  };

  const handleBatchDelete = async () => {
    if (selectedIds.length === 0) return toast.error('Chưa chọn sản phẩm nào!');
    if (!window.confirm(`Xóa ${selectedIds.length} sản phẩm vào thùng rác?`)) return;
    const r = await dispatch(batchDeleteProducts(selectedIds));
    if (batchDeleteProducts.fulfilled.match(r)) {
      toast.success(r.payload.message);
      reloadList();
    } else toast.error(r.payload || 'Thao tác thất bại!');
  };

  const handleRestore = async (id) => {
    const r = await dispatch(restoreProduct(id));
    if (restoreProduct.fulfilled.match(r)) {
      toast.success('Khôi phục thành công!');
      dispatch(fetchTrashProducts({ pageNumber: 0, pageSize: trashPagination.pageSize }));
    } else toast.error(r.payload || 'Thao tác thất bại!');
  };

  const handleBatchRestore = async () => {
    if (selectedIds.length === 0) return toast.error('Chưa chọn sản phẩm nào!');
    const r = await dispatch(batchRestoreProducts(selectedIds));
    if (batchRestoreProducts.fulfilled.match(r)) {
      toast.success(r.payload.message);
      dispatch(fetchTrashProducts({ pageNumber: 0, pageSize: trashPagination.pageSize }));
    } else toast.error(r.payload || 'Thao tác thất bại!');
  };

  const handlePermanentDelete = async (id) => {
    if (!window.confirm('Xóa VĨNH VIỄN sản phẩm này? Hành động này không thể hoàn tác!')) return;
    const r = await dispatch(permanentDeleteProduct(id));
    if (permanentDeleteProduct.fulfilled.match(r)) {
      toast.success('Đã xóa vĩnh viễn!');
    } else toast.error(r.payload || 'Thao tác thất bại!');
  };

  const reloadList = () => {
    if (viewMode === 'trash') dispatch(fetchTrashProducts({ pageNumber: params.pageNumber, pageSize: params.pageSize }));
    else dispatch(fetchProducts(params));
    dispatch(deselectAll());
  };

  const switchView = (mode) => {
    dispatch(setViewMode(mode));
    setLocalSearch('');
    clearFilters(); // Reset URL back to clean state when switching views
  };

  const allSelected = currentItems.length > 0 && selectedIds.length === currentItems.length;
  const someSelected = selectedIds.length > 0 && selectedIds.length < currentItems.length;

  const formatPrice = (price) => {
    if (!price) return '—';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  return (
    <div className="flex flex-col h-full relative space-y-6 pb-20 mx-auto lg:px-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-extrabold text-on-surface tracking-tight">
            {viewMode === 'trash' ? 'Thùng rác' : 'Quản lý'} <span className="text-primary">{viewMode === 'trash' ? '' : 'Sản phẩm'}</span>
          </h1>
          <p className="text-on-surface-variant font-medium max-w-lg">
            {viewMode === 'trash' ? 'Các sản phẩm đã xóa mềm, có thể khôi phục hoặc xóa vĩnh viễn.' : 'Quản lý danh mục sản phẩm mỹ phẩm với biến thể, giá và tồn kho.'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {viewMode === 'active' ? (
            <>
              <button onClick={() => switchView('trash')} className="bg-surface-container-highest text-on-surface font-bold px-5 py-3 rounded-xl flex items-center gap-2 text-sm hover:bg-surface-bright transition-colors border border-outline-variant">
                <MdDeleteSweep size={18} className="text-error" /> Thùng rác {trashPagination.totalElements > 0 && <span className="bg-error/20 text-error text-[10px] font-black px-2 py-0.5 rounded-full">{trashPagination.totalElements}</span>}
              </button>
              <button onClick={() => navigate('/products/create')} className="bg-gradient-to-br from-primary to-secondary text-on-primary-fixed font-bold px-6 py-3 rounded-xl flex items-center gap-2 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-primary/20 border border-primary/30">
                <MdAdd size={20} /> Thêm sản phẩm
              </button>
            </>
          ) : (
            <button onClick={() => switchView('active')} className="bg-gradient-to-br from-primary to-secondary text-on-primary-fixed font-bold px-6 py-3 rounded-xl flex items-center gap-2 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-primary/20 border border-primary/30">
              ← Quay lại
            </button>
          )}
        </div>
      </div>

      {/* Search + Batch Actions */}
      <div className="bg-surface-container p-4 rounded-xl flex flex-col md:flex-row justify-between items-center border border-outline-variant shadow-lg gap-4">
        <div className="flex flex-col md:flex-row gap-4 items-center flex-1 w-full">
          {viewMode === 'active' && (
            <div className="flex flex-col xl:flex-row gap-3 w-full hide-scrollbar">
              <div className="relative flex-1 min-w-[200px]">
                <MdSearch size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" />
                <input className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant rounded-lg pl-12 pr-4 py-3 focus:ring-2 focus:ring-primary/30 text-on-surface placeholder:text-outline text-sm outline-none transition-all" placeholder="Tìm kiếm sản phẩm..." value={localSearch} onChange={e => setLocalSearch(e.target.value)} />
              </div>

              <div className="flex flex-wrap md:flex-nowrap items-center gap-3">
                <select className="bg-surface-container-low border border-transparent hover:border-outline-variant rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/30 text-on-surface text-sm outline-none cursor-pointer flex-1" value={params.categoryId || ''} onChange={e => updateFilters({ categoryId: e.target.value || null })}>
                  <option value="">Tất cả Danh mục</option>
                  {categories.map(c => <option key={c.categoryId} value={c.categoryId}>{c.name}</option>)}
                </select>

                <select className="bg-surface-container-low border border-transparent hover:border-outline-variant rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/30 text-on-surface text-sm outline-none cursor-pointer flex-1" value={params.brandId || ''} onChange={e => updateFilters({ brandId: e.target.value || null })}>
                  <option value="">Tất cả Thương hiệu</option>
                  {brands.map(b => <option key={b.brandId} value={b.brandId}>{b.name}</option>)}
                </select>

                <select className="bg-surface-container-low border border-transparent hover:border-outline-variant rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/30 text-on-surface text-sm outline-none cursor-pointer flex-1" value={params.status || ''} onChange={e => updateFilters({ status: e.target.value || null })}>
                  <option value="">Tất cả Trạng thái</option>
                  <option value="ACTIVE">Đang bán</option>
                  <option value="INACTIVE">Ngừng bán</option>
                </select>
                
                {(params.keyword || params.categoryId || params.brandId || params.status) && (
                  <button onClick={() => { clearFilters(); setLocalSearch(''); }} className="px-4 py-2 bg-error/10 border border-error/20 text-error font-bold hover:bg-error/20 rounded-lg text-sm transition-colors whitespace-nowrap">
                    Xóa lọc
                  </button>
                )}
              </div>
            </div>
          )}
          {selectedIds.length > 0 && (
            <div className="flex items-center gap-3 w-full md:w-auto">
              <span className="text-[11px] font-black uppercase tracking-widest text-primary">{selectedIds.length} đã chọn</span>
              {viewMode === 'active' ? (
                <button onClick={handleBatchDelete} className="bg-error/10 text-error px-4 py-2.5 rounded-lg flex items-center gap-2 text-sm font-bold hover:bg-error/20 transition-colors border border-error/20">
                  <MdDelete size={16} /> Xóa hàng loạt
                </button>
              ) : (
                <>
                  <button onClick={handleBatchRestore} className="bg-emerald-400/10 text-emerald-400 px-4 py-2.5 rounded-lg flex items-center gap-2 text-sm font-bold hover:bg-emerald-400/20 transition-colors border border-emerald-400/20">
                    <MdRestoreFromTrash size={16} /> Khôi phục
                  </button>
                </>
              )}
            </div>
          )}
        </div>
        
        <div className="flex items-center bg-surface-container-low p-1 rounded-xl">
          <button onClick={() => setLayoutMode('grid')} className={`p-2 rounded-lg transition-colors ${layoutMode === 'grid' ? 'bg-primary/20 text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}>
            <MdGridView size={20} />
          </button>
          <button onClick={() => setLayoutMode('list')} className={`p-2 rounded-lg transition-colors ${layoutMode === 'list' ? 'bg-primary/20 text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}>
            <MdFormatListBulleted size={20} />
          </button>
        </div>
      </div>

      {/* Content View */}
      {layoutMode === 'list' ? (
        <div className="bg-surface-container rounded-[1.5rem] overflow-hidden shadow-2xl border border-outline-variant">
          <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-surface-container-high/60 border-b border-outline-variant">
                <th className="px-4 py-5 w-12">
                  <button onClick={() => allSelected ? dispatch(deselectAll()) : dispatch(selectAll())} className="text-on-surface-variant hover:text-primary transition-colors">
                    {allSelected ? <MdCheckBox size={22} className="text-primary" /> : someSelected ? <MdIndeterminateCheckBox size={22} className="text-primary" /> : <MdCheckBoxOutlineBlank size={22} />}
                  </button>
                </th>
                <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Sản phẩm</th>
                <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Danh mục</th>
                <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Giá</th>
                <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Tồn kho</th>
                <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Biến thể</th>
                <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Trạng thái</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {loading ? (
                <tr><td colSpan="8" className="text-center py-16"><ClipLoader color="#FF87BC" size={32} /><p className="text-on-surface-variant text-sm mt-3">Đang tải...</p></td></tr>
              ) : currentItems.length === 0 ? (
                <tr><td colSpan="8" className="text-center py-16 text-on-surface-variant text-sm font-medium">{viewMode === 'trash' ? 'Thùng rác trống.' : 'Chưa có sản phẩm nào.'}</td></tr>
              ) : (
                currentItems.map(product => {
                  const isSelected = selectedIds.includes(product.productId);
                  const mainImage = product.images?.find(i => i.isMain) || product.images?.[0];
                  return (
                    <tr key={product.productId} onClick={() => navigate(`/products/${product.productId}`)} className={`hover:bg-surface-container-highest/50 transition-colors cursor-pointer group ${isSelected ? 'bg-primary/5' : ''}`}>
                      <td className="px-4 py-4" onClick={e => e.stopPropagation()}>
                        <button type="button" onClick={() => dispatch(toggleSelectId(product.productId))} className="text-on-surface-variant hover:text-primary transition-colors">
                          {isSelected ? <MdCheckBox size={22} className="text-primary" /> : <MdCheckBoxOutlineBlank size={22} />}
                        </button>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-surface-container-low flex items-center justify-center border border-outline-variant overflow-hidden flex-shrink-0">
                            {mainImage?.imageUrl ? <img className="w-full h-full object-cover" src={mainImage.imageUrl} alt="" /> : <span className="text-lg font-black text-primary">{product.name?.charAt(0)}</span>}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-sm text-on-surface truncate max-w-[200px] xl:max-w-[250px] group-hover:text-primary transition-colors">{product.name}</div>
                            <div className="text-[11px] text-on-surface-variant font-mono truncate max-w-[200px] xl:max-w-[250px]">{product.slug}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-xs font-bold text-on-surface">{product.categoryName || '—'}</div>
                        <div className="text-[10px] text-on-surface-variant">{product.brandName || ''}</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm font-bold text-on-surface">{formatPrice(product.price)}</div>
                        {product.salePrice && <div className="text-[11px] text-error font-bold">{formatPrice(product.salePrice)}</div>}
                      </td>
                      <td className="px-4 py-4">
                        <span className={`text-sm font-bold ${product.totalStock > 0 ? 'text-emerald-400' : 'text-error'}`}>{product.totalStock}</span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="bg-surface-container-highest px-2.5 py-1 rounded-lg text-[11px] font-bold text-on-surface border border-outline-variant">{product.variants?.length || 0}</span>
                      </td>
                      <td className="px-4 py-4">
                        {product.status === 'ACTIVE' ? (
                          <span className="inline-flex items-center gap-1.5 bg-emerald-400/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg border border-emerald-400/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Đang bán
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 bg-surface-container-highest text-on-surface-variant text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg border border-outline-variant">
                            <span className="w-1.5 h-1.5 rounded-full bg-on-surface-variant"></span> Ngừng bán
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {viewMode === 'active' ? (
                            <>
                              <button type="button" onClick={() => navigate(`/products/${product.productId}`)} className="p-2 hover:bg-surface-container-low rounded-lg text-on-surface-variant hover:text-primary transition-all"><MdEdit size={18} /></button>
                              <button type="button" onClick={() => handleSoftDelete(product.productId)} className="p-2 hover:bg-error/10 rounded-lg text-on-surface-variant hover:text-error transition-all"><MdDelete size={18} /></button>
                            </>
                          ) : (
                            <>
                              <button type="button" onClick={() => handleRestore(product.productId)} className="p-2 hover:bg-emerald-400/10 rounded-lg text-on-surface-variant hover:text-emerald-400 transition-all" title="Khôi phục"><MdRestoreFromTrash size={18} /></button>
                              <button type="button" onClick={() => handlePermanentDelete(product.productId)} className="p-2 hover:bg-error/10 rounded-lg text-on-surface-variant hover:text-error transition-all" title="Xóa vĩnh viễn"><MdDeleteForever size={18} /></button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    ) : (
        <div className="mx-4 mt-2 mb-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {loading ? (
              <div className="col-span-full text-center py-16">
                <ClipLoader color="#FF87BC" size={32} />
                <p className="text-on-surface-variant text-sm mt-3">Đang tải...</p>
              </div>
            ) : currentItems.length === 0 ? (
              <div className="col-span-full text-center py-16 text-on-surface-variant text-sm font-medium">
                {viewMode === 'trash' ? 'Thùng rác trống.' : 'Chưa có sản phẩm nào.'}
              </div>
            ) : (
              currentItems.map(product => {
                const isSelected = selectedIds.includes(product.productId);
                const mainImage = product.images?.find(i => i.isMain) || product.images?.[0];

                return (
                  <div key={product.productId} className="product-card group relative bg-surface-container-low rounded-xl overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-black/40 hover:-translate-y-2 border border-outline-variant">
                    
                    {/* Checkbox Overlay */}
                    <div className="absolute top-3 left-3 z-20">
                      <button onClick={(e) => { e.stopPropagation(); dispatch(toggleSelectId(product.productId)); }} className={`w-6 h-6 rounded overflow-hidden outline-none transition-all flex items-center justify-center bg-surface-container-highest/60 backdrop-blur-md border ${isSelected ? 'border-primary bg-primary/20' : 'border-outline-variant/60 hover:border-outline-variant'}`}>
                        {isSelected && <MdCheckBox size={22} className="text-primary absolute" />}
                      </button>
                    </div>

                    {/* Image Box */}
                    <div className="relative aspect-square overflow-hidden bg-surface-container cursor-pointer" onClick={() => navigate(`/products/${product.productId}`)}>
                      {mainImage?.imageUrl ? (
                        <img className="product-image w-full h-full object-cover transition-transform duration-500" src={mainImage.imageUrl} alt={product.name} />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-5xl font-black text-primary/30 font-headline bg-surface-container">{product.name?.charAt(0)}</div>
                      )}

                      {/* Hover Actions Overlay */}
                      <div className="opacity-0 group-hover:opacity-100 absolute inset-0 bg-surface/60 backdrop-blur-[2px] flex items-center justify-center gap-4 transition-all duration-300 z-10">
                        {viewMode === 'active' ? (
                          <>
                            <button onClick={(e) => { e.stopPropagation(); navigate(`/products/${product.productId}`); }} className="w-10 h-10 rounded-full bg-surface text-on-surface flex items-center justify-center hover:bg-primary hover:text-white transition-colors" title="Chỉnh sửa">
                              <MdEdit size={20} />
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); handleSoftDelete(product.productId); }} className="w-10 h-10 rounded-full bg-surface text-on-surface flex items-center justify-center hover:bg-error hover:text-white transition-colors" title="Xoá mềm">
                              <MdDelete size={20} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button onClick={(e) => { e.stopPropagation(); handleRestore(product.productId); }} className="w-10 h-10 rounded-full bg-surface text-on-surface flex items-center justify-center hover:bg-emerald-400 hover:text-white transition-colors" title="Khôi phục">
                              <MdRestoreFromTrash size={20} />
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); handlePermanentDelete(product.productId); }} className="w-10 h-10 rounded-full bg-surface text-on-surface flex items-center justify-center hover:bg-error hover:text-white transition-colors" title="Xoá vĩnh viễn">
                              <MdDeleteForever size={20} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-5" onClick={() => navigate(`/products/${product.productId}`)} style={{ cursor: 'pointer' }}>
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-label uppercase tracking-widest text-primary font-bold">{product.brandName || 'CHƯA PHÂN LOẠI'}</span>
                        {product.status !== 'ACTIVE' ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-surface-container-highest text-on-surface-variant border border-outline-variant">Ngừng bán</span>
                        ) : product.totalStock > 10 ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-green-500/10 text-green-400 border border-green-500/20">Còn hàng</span>
                        ) : product.totalStock > 0 ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">Sắp hết ({product.totalStock})</span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-error/10 text-error border border-error/20">Hết hàng</span>
                        )}
                      </div>
                      
                      <h3 className="text-on-surface font-semibold text-sm line-clamp-2 mb-1 group-hover:text-primary transition-colors">{product.name}</h3>
                      <p className="text-xs text-on-surface-variant mb-4">{product.categoryName || 'Không xác định'}</p>
                      
                      <div className="flex items-end justify-between">
                        <div className="flex flex-col">
                          <span className="text-lg font-black text-on-surface">{formatPrice(product.salePrice || product.price)}</span>
                          {product.salePrice && <span className="text-[11px] text-on-surface-variant line-through opacity-60 mt-0.5">{formatPrice(product.price)}</span>}
                        </div>
                        {product.variants?.length > 0 && (
                          <span className="text-[10px] text-on-surface-variant bg-surface-container px-2 py-1 rounded border border-outline-variant">+{product.variants.length} biến thể</span>
                        )}
                      </div>
                    </div>

                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Pagination - Shared globally for both Views */}
      <Pagination
        pagination={currentPag}
        searchParams={searchParams}
        updateFilters={updateFilters}
      />
    </div>
  );
}
