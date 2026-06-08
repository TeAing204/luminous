import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-hot-toast';
import { uploadImage } from '../api/uploadApi';
import api from '../api/axios';
import { MdPalette, MdCloudUpload, MdImage, MdUnfoldMore, MdSearch, MdInfo, MdClose, MdStar, MdCategory } from 'react-icons/md';

const FONTS = [
  'Inter', 'Roboto', 'Poppins', 'Outfit', 'Playfair Display', 'Merriweather'
];

export default function StoreSetting() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    storeName: 'Luminous',
    primaryColor: '#ff87bc',
    secondaryColor: '#ad89ff',
    accentColor: '#fd81a7',
    storeLogoUrl: '',
    faviconUrl: '',
    headlineFont: 'Inter',
    bodyFont: 'Inter',
    featuredProductIds: ''
  });

  // Featured products search state
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [productSearch, setProductSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef(null);
  const searchTimeoutRef = useRef(null);

  // Featured categories state
  const [allCategories, setAllCategories] = useState([]);
  const [featuredCategories, setFeaturedCategories] = useState([]);

  const [initialSettings, setInitialSettings] = useState(null);

  // Fetch from DB
  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const response = await api.get('/settings');
        if (response.data) {
          setSettings(response.data);
          setInitialSettings(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch settings:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  // Load featured products details when settings load
  useEffect(() => {
    if (settings && settings.featuredProductIds) {
      const ids = String(settings.featuredProductIds).split(',').filter(Boolean);
      if (ids.length > 0) {
        Promise.all(ids.map(id => api.get(`/public/products/${id.trim()}`).then(r => r.data).catch(() => null)))
          .then(products => setFeaturedProducts(products.filter(Boolean)));
      }
    }
  }, [initialSettings]); // only on initial load

  // Load all categories
  useEffect(() => {
    api.get('/public/categories').then(res => {
      const data = res.data;
      setAllCategories(Array.isArray(data) ? data : (data?.content || []));
    }).catch(() => setAllCategories([]));
  }, []);

  // Load featured categories from settings
  useEffect(() => {
    if (settings && settings.featuredCategoryIds && allCategories.length > 0) {
      const ids = String(settings.featuredCategoryIds).split(',').filter(Boolean).map(Number);
      setFeaturedCategories(allCategories.filter(c => ids.includes(c.categoryId)));
    }
  }, [initialSettings, allCategories]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowDropdown(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = async (event, fieldName) => {
    const file = event.target.files[0];
    if (!file) return;

    // Optional: add loading state for image upload here

    try {
      const toastId = toast.loading('Uploading image...');
      const url = await uploadImage(file, 'store');
      
      setSettings(prev => ({ ...prev, [fieldName]: url }));
      toast.success('Image uploaded successfully!', { id: toastId });
    } catch (error) {
      console.error(error);
      toast.error('Failed to upload image. Please try again.');
    }
  };

  const hasChanges = () => {
    if (!initialSettings) return true; // if no initial settings, everything is a change
    // compare values
    for (const key in settings) {
      if (settings[key] !== initialSettings[key]) return true;
    }
    return false;
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Giả dụ API là PUT /admin/settings hoặc /settings tùy cấu hình Backend
      const response = await api.put('/settings', settings);
      setSettings(response.data);
      setInitialSettings(response.data);
      toast.success('Store settings published successfully!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    if (initialSettings) {
      setSettings(initialSettings);
    }
  };

  // Search products for featured selection
  const handleProductSearch = (value) => {
    setProductSearch(value);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    if (!value.trim()) { setSearchResults([]); return; }
    searchTimeoutRef.current = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const res = await api.get(`/public/products?keyword=${encodeURIComponent(value)}&pageSize=6`);
        const existing = featuredProducts.map(p => p.productId);
        setSearchResults((res.data.content || []).filter(p => !existing.includes(p.productId)));
      } catch { setSearchResults([]); }
      setSearchLoading(false);
    }, 350);
  };

  const addFeaturedProduct = (product) => {
    if (featuredProducts.length >= 8) { toast.error('Tối đa 8 sản phẩm!'); return; }
    const updated = [...featuredProducts, product];
    setFeaturedProducts(updated);
    setSettings(prev => ({ ...prev, featuredProductIds: updated.map(p => p.productId).join(',') }));
    setProductSearch('');
    setSearchResults([]);
    setShowDropdown(false);
  };

  const removeFeaturedProduct = (productId) => {
    const updated = featuredProducts.filter(p => p.productId !== productId);
    setFeaturedProducts(updated);
    setSettings(prev => ({ ...prev, featuredProductIds: updated.map(p => p.productId).join(',') }));
  };

  // Category handlers
  const addFeaturedCategory = (category) => {
    if (featuredCategories.length >= 3) { toast.error('Tối đa 3 danh mục!'); return; }
    if (featuredCategories.find(c => c.categoryId === category.categoryId)) return;
    const updated = [...featuredCategories, category];
    setFeaturedCategories(updated);
    setSettings(prev => ({ ...prev, featuredCategoryIds: updated.map(c => c.categoryId).join(',') }));
  };

  const removeFeaturedCategory = (categoryId) => {
    const updated = featuredCategories.filter(c => c.categoryId !== categoryId);
    setFeaturedCategories(updated);
    setSettings(prev => ({ ...prev, featuredCategoryIds: updated.map(c => c.categoryId).join(',') }));
  };

  if (loading) return <div className="p-10 text-on-surface">Đang tải cấu hình thương hiệu...</div>;

  return (
    <div className="flex flex-col h-full bg-surface text-on-surface">
      <div className="flex flex-1 overflow-hidden min-h-[85vh]">
        {/* Left: Settings Form */}
        <section className="w-1/2 overflow-y-auto no-scrollbar pr-8 flex flex-col gap-10">
          <header>
            <h1 className="text-3xl font-bold mb-2 tracking-tight">Thương hiệu Cửa hàng</h1>
            <p className="text-on-surface-variant">Xác định bản sắc hình ảnh và màu sắc thương hiệu của cửa hàng bạn.</p>
          </header>

          <div className="bg-surface-container rounded-xl p-8 flex flex-col gap-6 border border-outline-variant shadow-lg">
            <h3 className="text-lg font-bold text-on-surface">Thông tin chung</h3>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">Tên cửa hàng</label>
              <input 
                name="storeName"
                value={settings.storeName || ''}
                onChange={handleChange}
                className="w-full bg-surface-container-low border border-outline-variant rounded-lg p-3 text-sm text-on-surface focus:border-primary/50 outline-none"
                placeholder="VD: LUXE STORE"
              />
            </div>
          </div>

          {/* Color Palette Section */}
          <div className="bg-surface-container rounded-xl p-8 flex flex-col gap-6 border border-outline-variant shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-on-surface">Màu sắc Thương hiệu</h3>
              <MdPalette className="text-primary text-xl" />
            </div>
            
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {[
                { name: 'primaryColor', label: 'Màu chính' },
                { name: 'secondaryColor', label: 'Màu phụ' },
                { name: 'accentColor', label: 'Màu nhấn' }
              ].map((color) => (
                <div key={color.name} className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">{color.label}</label>
                  <div className="flex items-center gap-3 p-3 bg-surface-container-low rounded-lg border border-outline-variant/30">
                    <input 
                      type="color" 
                      name={color.name}
                      value={settings[color.name] || '#ffffff'}
                      onChange={handleChange}
                      className="w-8 h-8 rounded-md bg-transparent border-0 cursor-pointer overflow-hidden p-0"
                    />
                    <span className="font-mono text-sm uppercase">{settings[color.name]}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Assets Upload Section */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            <div className="bg-surface-container rounded-xl p-8 flex flex-col gap-4 border border-outline-variant shadow-lg">
              <h3 className="text-lg font-bold text-on-surface">Logo cửa hàng</h3>
              <label className="aspect-square rounded-xl bg-surface-container-low border-2 border-dashed border-outline-variant flex flex-col items-center justify-center gap-3 group hover:border-primary/50 transition-colors cursor-pointer overflow-hidden relative">
                {settings.storeLogoUrl ? (
                  <img src={settings.storeLogoUrl} alt="Store Logo" className="w-full h-full object-contain p-4" />
                ) : (
                  <>
                    <div className="p-4 rounded-full bg-surface-container-highest text-primary flex items-center justify-center">
                      <MdCloudUpload className="text-3xl" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold text-on-surface">Tải Logo lên</p>
                      <p className="text-xs text-on-surface-variant">SVG, PNG tối đa 2MB</p>
                    </div>
                  </>
                )}
                <input 
                  type="file" 
                  accept="image/png, image/jpeg, image/svg+xml" 
                  onChange={(e) => handleFileUpload(e, 'storeLogoUrl')}
                  className="hidden" 
                />
              </label>
            </div>

            <div className="bg-surface-container rounded-xl p-8 flex flex-col gap-4 border border-outline-variant shadow-lg">
              <h3 className="text-lg font-bold text-on-surface">Favicon</h3>
              <label className="aspect-square rounded-xl bg-surface-container-low border-2 border-dashed border-outline-variant flex flex-col items-center justify-center gap-3 group hover:border-primary/50 transition-colors cursor-pointer overflow-hidden relative">
                {settings.faviconUrl ? (
                  <img src={settings.faviconUrl} alt="Favicon" className="w-16 h-16 object-contain" />
                ) : (
                  <>
                    <div className="p-4 rounded-full bg-surface-container-highest text-primary flex items-center justify-center">
                      <MdImage className="text-3xl" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold text-on-surface">Tải Favicon lên</p>
                      <p className="text-xs text-on-surface-variant">32x32 hoặc 64x64px</p>
                    </div>
                  </>
                )}
                <input 
                  type="file" 
                  accept="image/png, image/ico" 
                  onChange={(e) => handleFileUpload(e, 'faviconUrl')}
                  className="hidden" 
                />
              </label>
            </div>
          </div>

          <div className="bg-surface-container rounded-xl p-8 flex flex-col gap-6 border border-outline-variant shadow-lg">
            <h3 className="text-lg font-bold text-on-surface">Phông chữ</h3>
            <div className="flex flex-col gap-4">
              <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant/30 relative">
                <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-2 block">Phông chữ Tiêu đề</label>
                <select 
                  name="headlineFont"
                  value={settings.headlineFont}
                  onChange={handleChange}
                  className="w-full bg-transparent text-xl font-bold appearance-none outline-none cursor-pointer"
                >
                  {FONTS.map(font => <option key={font} value={font} className="bg-surface-container">{font}</option>)}
                </select>
                <MdUnfoldMore className="text-on-surface-variant absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              
              <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant/30 relative">
                <label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-2 block">Phông chữ Văn bản</label>
                <select 
                  name="bodyFont"
                  value={settings.bodyFont}
                  onChange={handleChange}
                  className="w-full bg-transparent text-md appearance-none outline-none cursor-pointer"
                >
                  {FONTS.map(font => <option key={font} value={font} className="bg-surface-container">{font}</option>)}
                </select>
                <MdUnfoldMore className="text-on-surface-variant absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Featured Products Section */}
          <div className="bg-surface-container rounded-xl p-8 flex flex-col gap-6 border border-outline-variant shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
                <MdStar className="text-amber-400" /> Sản phẩm nổi bật trang chủ
              </h3>
              <span className="text-xs text-on-surface-variant font-bold">{featuredProducts.length}/8</span>
            </div>
            <p className="text-xs text-on-surface-variant -mt-3">Chọn sản phẩm hiển thị ở hero section trang chủ. Tìm kiếm và chọn tối đa 8 sản phẩm.</p>

            {/* Search Input */}
            <div className="relative" ref={searchRef}>
              <div className="flex items-center gap-2 bg-surface-container-low border border-outline-variant rounded-lg p-3">
                <MdSearch className="text-on-surface-variant text-lg" />
                <input
                  value={productSearch}
                  onChange={e => { handleProductSearch(e.target.value); setShowDropdown(true); }}
                  onFocus={() => searchResults.length > 0 && setShowDropdown(true)}
                  placeholder="Tìm sản phẩm theo tên..."
                  className="w-full bg-transparent text-sm text-on-surface outline-none placeholder:text-outline"
                />
                {searchLoading && <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />}
              </div>

              {/* Dropdown Results */}
              {showDropdown && searchResults.length > 0 && (
                <div className="absolute z-50 top-full mt-1 left-0 right-0 bg-surface-container border border-outline-variant rounded-xl shadow-2xl max-h-72 overflow-y-auto">
                  {searchResults.map(product => (
                    <div
                      key={product.productId}
                      onClick={() => addFeaturedProduct(product)}
                      className="flex items-center gap-3 p-3 hover:bg-surface-container-high cursor-pointer transition-colors border-b border-outline-variant last:border-b-0"
                    >
                      <img
                        src={product.images?.[0]?.imageUrl || 'https://via.placeholder.com/48'}
                        alt={product.name}
                        className="w-10 h-10 rounded-lg object-cover bg-white flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-on-surface truncate">{product.name}</p>
                        <p className="text-xs text-primary font-bold">
                          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.salePrice || product.price)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Selected Products Grid */}
            {featuredProducts.length > 0 ? (
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
                {featuredProducts.map((product, idx) => (
                  <div key={product.productId} className="relative group bg-surface-container-low rounded-xl p-3 border border-outline-variant/30 hover:border-primary/30 transition-colors">
                    <button
                      onClick={() => removeFeaturedProduct(product.productId)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-10"
                    >
                      <MdClose className="text-sm" />
                    </button>
                    <div className="absolute top-2 left-2 w-5 h-5 rounded-full bg-primary/20 text-primary text-[10px] font-bold flex items-center justify-center">
                      {idx + 1}
                    </div>
                    <img
                      src={product.images?.[0]?.imageUrl || 'https://via.placeholder.com/80'}
                      alt={product.name}
                      className="w-full aspect-square object-contain bg-white rounded-lg mb-2"
                    />
                    <p className="text-xs font-medium text-on-surface truncate">{product.name}</p>
                    <p className="text-xs text-primary font-bold">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.salePrice || product.price)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-on-surface-variant/50">
                <MdStar className="text-4xl mx-auto mb-2 opacity-30" />
                <p className="text-sm">Chưa chọn sản phẩm nổi bật nào</p>
              </div>
            )}
          </div>

          {/* Featured Categories Section */}
          <div className="bg-surface-container rounded-xl p-8 flex flex-col gap-6 border border-outline-variant shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
                <MdCategory className="text-blue-400" /> Danh mục nổi bật trang chủ
              </h3>
              <span className="text-xs text-on-surface-variant font-bold">{featuredCategories.length}/3</span>
            </div>
            <p className="text-xs text-on-surface-variant -mt-3">Chọn tối đa 3 danh mục hiển thị ở trang chủ. Mỗi danh mục sẽ tự động hiển thị 3 sản phẩm bán chạy nhất.</p>

            {/* Category Select */}
            <div className="flex flex-wrap gap-2">
              {allCategories
                .filter(c => !featuredCategories.find(fc => fc.categoryId === c.categoryId))
                .map(cat => (
                  <button
                    key={cat.categoryId}
                    onClick={() => addFeaturedCategory(cat)}
                    className="px-4 py-2 rounded-lg bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface hover:border-primary/50 hover:bg-primary/10 transition-all"
                  >
                    + {cat.name}
                  </button>
                ))
              }
            </div>

            {/* Selected Categories */}
            {featuredCategories.length > 0 ? (
              <div className="flex flex-col gap-3">
                {featuredCategories.map((cat, idx) => (
                  <div key={cat.categoryId} className="flex items-center gap-3 p-3 bg-surface-container-low rounded-xl border border-outline-variant/30">
                    <div className="w-8 h-8 rounded-full bg-primary/20 text-primary text-sm font-bold flex items-center justify-center">
                      {idx + 1}
                    </div>
                    <span className="flex-1 font-medium text-on-surface">{cat.name}</span>
                    <span className="text-xs text-on-surface-variant">3 sản phẩm bán chạy</span>
                    <button
                      onClick={() => removeFeaturedCategory(cat.categoryId)}
                      className="w-7 h-7 bg-red-500/20 text-red-400 rounded-full flex items-center justify-center hover:bg-red-500/40 transition-colors"
                    >
                      <MdClose className="text-sm" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-on-surface-variant/50">
                <MdCategory className="text-4xl mx-auto mb-2 opacity-30" />
                <p className="text-sm">Chưa chọn danh mục nào</p>
              </div>
            )}
          </div>

          {/* Footer Spacer */}
          <div className="h-10"></div>
        </section>

        {/* Right: Live Preview Panel */}
        <section className="w-1/2 p-10 bg-surface-container-low flex flex-col gap-6 relative rounded-3xl border border-outline-variant ml-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-error"></div>
              <div className="w-3 h-3 rounded-full bg-amber-400"></div>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">Xem trước</span>
            </div>
          </div>

          {/* Mini Storefront Emulator */}
          <div className="flex-1 bg-background rounded-2xl shadow-2xl overflow-hidden border border-outline-variant flex flex-col relative"
               style={{ 
                 '--preview-primary': settings.primaryColor || '#ff87bc',
                 '--preview-secondary': settings.secondaryColor || '#ad89ff',
                 '--preview-headline': `"${settings.headlineFont}", sans-serif`,
                 '--preview-body': `"${settings.bodyFont}", sans-serif`,
                 fontFamily: 'var(--preview-body)'
               }}
          >
            {/* Emulator Header */}
            <div className="h-14 px-6 flex items-center justify-between bg-surface-container-high border-b border-outline-variant">
              <div className="flex items-center gap-2">
                {settings.storeLogoUrl ? (
                   <img src={settings.storeLogoUrl} alt="Logo" className="w-6 h-6 object-contain" />
                ) : (
                   <div className="w-6 h-6 rounded" style={{ background: `linear-gradient(to bottom right, var(--preview-primary), var(--preview-secondary))` }}></div>
                )}
                <span className="font-bold text-sm tracking-tight truncate max-w-[120px]" style={{ fontFamily: 'var(--preview-headline)' }}>
                  {settings.storeName || 'MY STORE'}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <div className="hidden sm:flex gap-4">
                   <div className="w-10 h-1.5 rounded-full bg-surface-container-highest"></div>
                   <div className="w-10 h-1.5 rounded-full bg-surface-container-highest"></div>
                   <div className="w-10 h-1.5 rounded-full bg-surface-container-highest"></div>
                </div>
                <div className="w-6 h-6 rounded-full flex items-center justify-center border border-outline-variant">
                  <MdSearch className="text-[14px]" />
                </div>
              </div>
            </div>

            {/* Emulator Hero */}
            <div className="relative h-64 group bg-surface-container-lowest">
              <img className="w-full h-full object-cover opacity-50 block" alt="Store hero" src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=600&auto=format&fit=crop"/>
              <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center p-8 text-center backdrop-blur-[2px]">
                <h2 className="text-3xl font-extrabold text-white mb-3 leading-tight" style={{ fontFamily: 'var(--preview-headline)' }}>
                  Elevate Your Style
                </h2>
                <p className="text-white/80 max-w-sm mb-6 text-sm">Curated premium collections for the modern aesthetic.</p>
                <button 
                  className="px-6 py-2.5 rounded-full font-bold text-black shadow-lg transition-transform hover:scale-105"
                  style={{ background: `linear-gradient(to right, var(--preview-primary), var(--preview-secondary))` }}
                >
                  Shop Collection
                </button>
              </div>
            </div>

            {/* Emulator Grid */}
            <div className="p-6 grid grid-cols-2 gap-4 bg-surface flex-1">
              {[1, 2].map((i) => (
                <div key={i} className="flex flex-col gap-3">
                  <div className="aspect-square rounded-xl bg-surface-container-high overflow-hidden">
                     {/* Placeholder image */}
                     <div className="w-full h-full bg-surface-container-highest opacity-50 object-cover" />
                  </div>
                  <div className="h-2 w-3/4 rounded-full bg-surface-container-high"></div>
                  <div className="h-2 w-1/2 rounded-full" style={{ backgroundColor: 'var(--preview-primary)', opacity: 0.8 }}></div>
                </div>
              ))}
            </div>
            
            {/* Overlay to intercept clicks in preview */}
            <div className="absolute inset-0 z-10 cursor-default"></div>
          </div>

          {/* Sticky Action Bar */}
          {hasChanges() && (
            <div className="absolute bottom-10 left-10 right-10 bg-surface/80 backdrop-blur-xl rounded-2xl p-4 flex items-center justify-between border border-primary/30 shadow-2xl z-20 transition-all duration-300 animate-fade-in-up">
              <div className="flex items-center gap-3 ml-2">
                <MdInfo className="text-primary text-xl animate-pulse" />
                <p className="text-sm text-on-surface font-medium">Phát hiện thay đổi chưa lưu</p>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={handleDiscard}
                  disabled={saving}
                  className="px-6 py-2 rounded-xl text-sm font-bold text-on-surface hover:bg-white/10 transition-colors disabled:opacity-50"
                >
                  Huỷ bỏ
                </button>
                <button 
                  onClick={handleSave}
                  disabled={saving}
                  className="px-8 py-2.5 bg-gradient-to-r from-[#ff87bc] to-[#ad89ff] rounded-xl text-sm font-bold text-black shadow-lg shadow-primary/20 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-75 disabled:scale-100"
                >
                  {saving ? (
                    <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"></span>
                  ) : null}
                  Lưu thay đổi
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
