import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllBanners, createBanner, updateBanner, deleteBanner, toggleBannerActive } from '../store/slices/bannerSlice';
import { uploadImage } from '../api/uploadApi';
import { 
  MdSearch, MdAdd, MdEdit, MdDelete,
  MdClose, MdCloudUpload
} from 'react-icons/md';
import toast from 'react-hot-toast';
import { ClipLoader } from 'react-spinners';

export default function Banners() {
  const dispatch = useDispatch();
  const { banners, status } = useSelector(state => state.banners);
  const loading = status === 'loading';

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    imageUrl: '',
    linkUrl: '',
    displayOrder: 0,
    isActive: true
  });
  
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    dispatch(fetchAllBanners());
  }, [dispatch]);

  const handleOpenCreate = () => {
    setEditingBanner(null);
    setFormData({ title: '', imageUrl: '', linkUrl: '', displayOrder: banners.length, isActive: true });
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (banner) => {
    setEditingBanner(banner);
    setFormData({ ...banner });
    setIsDrawerOpen(true);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Vui lòng chọn file hình ảnh hợp lệ.');
      return;
    }

    setIsUploading(true);
    try {
      const url = await uploadImage(file, 'banners');
      setFormData((prev) => ({ ...prev, imageUrl: url }));
      toast.success('Tải ảnh lên thành công!');
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Lỗi khi tải ảnh lên. Vui lòng thử lại.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      toast.error('Tiêu đề không được để trống!');
      return;
    }
    if (!formData.imageUrl.trim()) {
      toast.error('Vui lòng tải ảnh lên!');
      return;
    }

    try {
      if (editingBanner) {
        await dispatch(updateBanner({ id: editingBanner.id, data: formData })).unwrap();
        toast.success('Cập nhật banner thành công!');
      } else {
        await dispatch(createBanner(formData)).unwrap();
        toast.success('Thêm banner thành công!');
      }
      setIsDrawerOpen(false);
      dispatch(fetchAllBanners());
    } catch (error) {
      toast.error('Có lỗi xảy ra, vui lòng thử lại!');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xoá banner này?')) return;
    try {
      await dispatch(deleteBanner(id)).unwrap();
      toast.success('Xoá banner thành công!');
    } catch (error) {
      toast.error('Không thể xoá banner!');
    }
  };

  const handleToggle = (id) => {
    dispatch(toggleBannerActive(id));
  };

  return (
    <div>
      <div className="flex flex-col h-full relative space-y-6 pb-20 mx-auto lg:px-4">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-extrabold text-on-surface tracking-tight">Quản lý Banners</h1>
            <p className="text-on-surface-variant font-medium max-w-lg">Cấu hình hình ảnh, chiến dịch quảng cáo và slider hiển thị trên trang chủ.</p>
          </div>
          <button 
            onClick={handleOpenCreate}
            className="bg-gradient-to-br from-primary to-secondary text-on-primary-fixed font-bold px-8 py-3.5 rounded-xl flex items-center gap-2 hover:scale-[1.02] active:scale-95 transition-transform shadow-xl shadow-primary/20 border border-primary/30"
          >
            <MdAdd size={20} />
            Thêm Banner
          </button>
        </div>

        {/* Table Container */}
        <div className="bg-surface-container rounded-xl overflow-hidden shadow-2xl border border-outline-variant">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-surface-container-high/60 border-b border-outline-variant">
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Vị trí</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Hình ảnh</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Tiêu đề</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Đường dẫn (Link)</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant text-center">Trạng thái</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-on-surface-variant text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="text-center py-16">
                      <ClipLoader color="#FF87BC" size={32} />
                      <p className="text-on-surface-variant text-sm mt-3">Đang tải danh sách banner...</p>
                    </td>
                  </tr>
                ) : banners.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-16 text-on-surface-variant text-sm font-medium">
                      Chưa có banner nào. Hãy tạo banner đầu tiên!
                    </td>
                  </tr>
                ) : (
                  banners.map((banner) => (
                    <tr key={banner.id} className="hover:bg-surface-container-highest/50 transition-colors group">
                      <td className="px-6 py-5">
                        <span className="text-sm font-bold text-on-surface">{banner.displayOrder}</span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="w-32 h-16 rounded-lg bg-surface-container-low border border-outline-variant shadow-sm overflow-hidden flex items-center justify-center">
                          {banner.imageUrl ? (
                            <img className="w-full h-full object-cover" src={banner.imageUrl} alt={banner.title} />
                          ) : (
                            <span className="text-xs text-on-surface-variant">No Image</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="font-black text-sm text-on-surface group-hover:text-primary transition-colors">{banner.title}</div>
                      </td>
                      <td className="px-6 py-5">
                        <span className="bg-surface-container-lowest text-secondary text-[11px] tracking-wide font-mono px-2.5 py-1.5 rounded-lg border border-secondary/20 truncate block max-w-[200px]">
                          {banner.linkUrl || 'N/A'}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-center">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={banner.isActive} 
                            onChange={() => handleToggle(banner.id)} 
                          />
                          <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary border border-outline-variant"></div>
                        </label>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleOpenEdit(banner)} className="p-2 hover:bg-surface-container-low rounded-lg text-on-surface-variant hover:text-primary transition-all shadow-sm">
                            <MdEdit size={20} />
                          </button>
                          <button onClick={() => handleDelete(banner.id)} className="p-2 hover:bg-error/10 rounded-lg text-on-surface-variant hover:text-error transition-all shadow-sm border border-transparent hover:border-error/20">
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

      </div>

      {/* Right-side Drawer Form */}
      <div className={`fixed inset-0 z-[100] transition-all duration-500 flex justify-end ${isDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsDrawerOpen(false)}></div>
        
        <div className={`w-full max-w-lg bg-surface-container-low h-full flex flex-col shadow-[-12px_0_64px_-4px_rgba(0,0,0,0.6)] transform transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] relative z-10 ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          
          <div className="p-8 bg-surface-container/50 backdrop-blur-xl flex items-center justify-between border-b border-outline-variant">
            <div>
              <h2 className="text-2xl font-black text-on-surface tracking-tight">
                {editingBanner ? 'Cập nhật Banner' : 'Thêm Banner mới'}
              </h2>
              <p className="text-xs font-medium text-on-surface-variant mt-1">
                {editingBanner ? 'Thay đổi thông tin hình ảnh' : 'Tải lên hình ảnh chiến dịch mới'}
              </p>
            </div>
            <button disabled={isUploading} onClick={() => setIsDrawerOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-bright text-on-surface-variant hover:text-on-surface transition-all border border-outline-variant disabled:opacity-50">
              <MdClose size={20} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-8 space-y-8 hide-scrollbar">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary">Tiêu đề chiến dịch <span className="text-error">*</span></label>
              <input 
                className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-primary/40 text-sm font-bold text-on-surface outline-none transition-all placeholder:text-outline/50" 
                placeholder="VD: Flash Sale Giáng Sinh..." 
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary">Hình ảnh Banner <span className="text-error">*</span></label>
              <div className="w-full bg-surface-container border border-dashed border-outline-variant rounded-xl p-6 text-center hover:bg-surface-container-high transition-colors">
                {formData.imageUrl ? (
                  <div className="relative inline-block w-full">
                    <img src={formData.imageUrl} alt="Banner Preview" className="w-full h-auto max-h-[200px] object-cover rounded-lg border border-outline-variant" />
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      className="absolute bottom-3 right-3 bg-primary text-on-primary-fixed text-xs font-bold px-3 py-1.5 rounded-lg shadow-md hover:bg-primary-dark transition-colors disabled:opacity-50"
                    >
                      Đổi ảnh
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2 py-4">
                    <MdCloudUpload size={48} className="text-primary/50" />
                    <p className="text-xs text-on-surface-variant font-medium">Tỉ lệ khuyên dùng 2:1 hoặc 16:9</p>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      className="mt-2 flex items-center justify-center gap-2 bg-surface-container-high border border-outline-variant text-on-surface text-sm font-bold px-4 py-2 rounded-lg hover:bg-surface-bright transition-colors disabled:opacity-50"
                    >
                      {isUploading ? <ClipLoader size={16} color="var(--primary)" /> : <MdCloudUpload size={16} />}
                      {isUploading ? 'Đang tải lên...' : 'Chọn ảnh từ máy tính'}
                    </button>
                  </div>
                )}
                <input
                  type="file"
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  accept="image/*"
                  onChange={handleFileChange}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Đường dẫn trỏ tới (Link URL)</label>
              <input 
                className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-primary/40 text-sm font-bold text-on-surface outline-none transition-all placeholder:text-outline/50" 
                placeholder="VD: /products?category=Makeup" 
                type="text"
                value={formData.linkUrl}
                onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Vị trí hiển thị (0, 1, 2...)</label>
              <input 
                className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-primary/40 text-sm font-bold text-on-surface outline-none transition-all placeholder:text-outline/50" 
                type="number"
                value={formData.displayOrder}
                onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
              />
            </div>
          </div>
          
          <div className="p-6 border-t border-outline-variant bg-surface-container/80 backdrop-blur-xl flex items-center gap-4">
            <button disabled={isUploading} onClick={() => setIsDrawerOpen(false)} className="flex-1 bg-surface-container border border-outline-variant text-on-surface text-sm font-bold py-3.5 rounded-xl hover:bg-surface-bright transition-colors active:scale-95 disabled:opacity-50">
              Huỷ
            </button>
            <button 
              onClick={handleSubmit} 
              disabled={isUploading || !formData.title || !formData.imageUrl}
              className="flex-1 bg-gradient-to-r from-primary to-secondary text-on-primary-fixed text-sm font-black py-3.5 rounded-xl shadow-xl shadow-primary/20 hover:scale-[1.02] transition-transform active:scale-95 border border-primary/30 disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
            >
              {editingBanner ? 'Lưu thay đổi' : 'Tạo Banner'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
