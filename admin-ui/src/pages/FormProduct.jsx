import React, { useEffect, useState, useRef, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { MdArrowBack, MdAdd, MdClose, MdDelete, MdImage, MdCloudUpload, MdAutoAwesome } from 'react-icons/md';
import { createProduct, fetchVariantOptions, fetchProductById, updateProduct, setCurrentProduct, generateAIDescription } from '../store/slices/productSlice';
import { fetchCategories } from '../store/slices/categorySlice';
import { fetchBrands } from '../store/slices/brandSlice';
import { uploadImage } from '../api/uploadApi';
import toast from 'react-hot-toast';
import { ClipLoader } from 'react-spinners';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

export default function FormProduct() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const { items: categories } = useSelector(s => s.categories);
  const { items: brands } = useSelector(s => s.brands);
  const { variantOptions, currentProduct, loading: productsLoading } = useSelector(s => s.products);

  const [form, setForm] = useState({
    name: '', shortDescription: '', price: '', salePrice: '',
    categoryId: '', brandId: '', status: 'ACTIVE',
  });
  const [isSale, setIsSale] = useState(false);
  const [discountPercent, setDiscountPercent] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  // images: { file?: File, imageUrl?: string, isMain: boolean, uploading?: boolean, preview?: string }
  const [images, setImages] = useState([]);
  const [variants, setVariants] = useState([]);
  const [simpleStock, setSimpleStock] = useState(0); // tồn kho cho sản phẩm không có biến thể
  const [loading, setLoading] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false); // 'short' | 'full' | 'all' | false
  const fileInputRef = useRef(null);
  const quillRef = useRef(null);

  // Quill image handler: upload to Cloudinary instead of base64
  const imageHandler = () => {
    const input = document.createElement('input');
    input.setAttribute('type', 'file');
    input.setAttribute('accept', 'image/*');
    input.click();
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      try {
        toast.loading('Đang upload ảnh...', { id: 'quill-img' });
        const url = await uploadImage(file, 'descriptions');
        toast.success('Upload ảnh thành công!', { id: 'quill-img' });
        const quill = quillRef.current?.getEditor();
        if (quill) {
          const range = quill.getSelection(true);
          quill.insertEmbed(range.index, 'image', url);
          quill.setSelection(range.index + 1);
        }
      } catch {
        toast.error('Upload ảnh thất bại!', { id: 'quill-img' });
      }
    };
  };

  const quillModules = useMemo(() => ({
    toolbar: {
      container: [
        [{ 'header': [1, 2, 3, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ 'color': [] }, { 'background': [] }],
        [{ 'list': 'ordered' }, { 'list': 'bullet' }],
        [{ 'align': [] }],
        ['link', 'image'],
        ['clean'],
      ],
      handlers: { image: imageHandler },
    },
  }), []);

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchBrands());
    dispatch(fetchVariantOptions());
    if (isEditMode) {
      dispatch(fetchProductById(id));
    }
    return () => {
      if (isEditMode) dispatch(setCurrentProduct(null));
    };
  }, [dispatch, id, isEditMode]);

  useEffect(() => {
    if (isEditMode && currentProduct) {
      const hasSale = currentProduct.salePrice && currentProduct.salePrice < currentProduct.price;
      setIsSale(!!hasSale);
      if (hasSale) {
         setDiscountPercent(Math.round(((currentProduct.price - currentProduct.salePrice) / currentProduct.price) * 100));
      } else {
         setDiscountPercent('');
      }

      setForm({
        name: currentProduct.name || '',
        shortDescription: currentProduct.shortDescription || currentProduct.description || '',
        price: currentProduct.price || '',
        salePrice: hasSale ? currentProduct.salePrice : '',
        categoryId: currentProduct.categoryId || '',
        brandId: currentProduct.brandId || '',
        status: currentProduct.status || 'ACTIVE'
      });
      setFullDescription(currentProduct.fullDescription || '');
      setImages(currentProduct.images && currentProduct.images.length > 0 
        ? currentProduct.images.map(img => ({
          imageId: img.imageId,
          imageUrl: img.imageUrl,
          isMain: img.isMain,
          preview: img.imageUrl,
          uploading: false
        }))
        : []
      );
      setVariants(currentProduct.variants || []);
      // Nếu là sản phẩm đơn giản (1 variant ẩn không có variantValues), đọc số lượng
      const allVariants = currentProduct.variants || [];
      const isSimple = allVariants.length === 1 && (!allVariants[0].variantValues || allVariants[0].variantValues.length === 0);
      if (isSimple) {
        setSimpleStock(allVariants[0].stockQuantity || 0);
        setVariants([]); // ẩn đi, hiện ô simpleStock thay thế
      }
    }
  }, [currentProduct, isEditMode]);

  // === IMAGE MANAGEMENT ===
  const handleSelectFiles = (e) => {
    const files = Array.from(e.target.files);
    const newImages = files.map((file, idx) => ({
      file,
      imageUrl: '',
      isMain: images.length === 0 && idx === 0,
      uploading: false,
      preview: URL.createObjectURL(file),
    }));
    setImages(prev => [...prev, ...newImages]);
    e.target.value = ''; // reset input
  };

  const removeImage = (idx) => {
    const img = images[idx];
    if (img.preview) URL.revokeObjectURL(img.preview);
    const newImages = images.filter((_, i) => i !== idx);
    if (newImages.length > 0 && !newImages.some(i => i.isMain)) newImages[0].isMain = true;
    setImages(newImages);
  };

  const setMainImage = (idx) => {
    setImages(images.map((img, i) => ({ ...img, isMain: i === idx })));
  };

  // === VARIANT IMAGE ===
  const handleVariantImage = async (vIdx, e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    const newVariants = [...variants];
    newVariants[vIdx] = { ...newVariants[vIdx], imageUploading: true, imagePreview: URL.createObjectURL(file) };
    setVariants(newVariants);

    try {
      const url = await uploadImage(file, 'variants');
      const updated = [...variants];
      updated[vIdx] = { ...updated[vIdx], imageUrl: url, imageUploading: false };
      setVariants(updated);
      toast.success('Upload ảnh biến thể thành công!');
    } catch {
      const updated = [...variants];
      updated[vIdx] = { ...updated[vIdx], imageUploading: false, imagePreview: '' };
      setVariants(updated);
      toast.error('Upload ảnh biến thể thất bại!');
    }
  };

  // === VARIANT MANAGEMENT ===
  const addVariant = () => {
    setVariants([...variants, {
      sku: '', price: '', salePrice: '', stockQuantity: 0, imageUrl: '', imagePreview: '', imageUploading: false,
      variantValues: [{ optionName: '', valueName: '' }],
    }]);
  };
  const removeVariant = (idx) => setVariants(variants.filter((_, i) => i !== idx));
  const updateVariant = (idx, field, value) => {
    const n = [...variants]; n[idx] = { ...n[idx], [field]: value }; setVariants(n);
  };
  const addVariantValue = (vIdx) => {
    const n = [...variants]; n[vIdx].variantValues = [...n[vIdx].variantValues, { optionName: '', valueName: '' }]; setVariants(n);
  };
  const removeVariantValue = (vIdx, valIdx) => {
    const n = [...variants]; n[vIdx].variantValues = n[vIdx].variantValues.filter((_, i) => i !== valIdx); setVariants(n);
  };
  const updateVariantValue = (vIdx, valIdx, field, value) => {
    const n = [...variants]; n[vIdx].variantValues = [...n[vIdx].variantValues];
    n[vIdx].variantValues[valIdx] = { ...n[vIdx].variantValues[valIdx], [field]: value }; setVariants(n);
  };

  // === SUBMIT ===
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Tên sản phẩm không được trống!');
    if (!form.price) return toast.error('Giá sản phẩm không được trống!');
    
    if (isSale) {
      if (!form.salePrice || parseFloat(form.salePrice) >= parseFloat(form.price)) {
        return toast.error('Giá khuyến mãi phải nhỏ hơn giá gốc!');
      }
    }

    for (let i = 0; i < variants.length; i++) {
      const v = variants[i];
      if (!v.sku.trim()) return toast.error(`Biến thể ${i + 1}: SKU không được trống!`);
      // Bỏ kiểm tra v.price vì nếu trống sẽ lấy form.price
      for (let j = 0; j < v.variantValues.length; j++) {
        if (!v.variantValues[j].optionName.trim() || !v.variantValues[j].valueName.trim()) {
          return toast.error(`Biến thể ${i + 1}: Thuộc tính ${j + 1} chưa đầy đủ!`);
        }
      }
    }

    setLoading(true);

    try {
      // 1. Upload tất cả ảnh sản phẩm lên Cloudinary
      const uploadedImages = [];
      for (let i = 0; i < images.length; i++) {
        const img = images[i];
        let url = img.imageUrl;
        if (img.file && !img.imageUrl) {
          // Cần upload
          setImages(prev => prev.map((im, idx) => idx === i ? { ...im, uploading: true } : im));
          url = await uploadImage(img.file, 'products');
          setImages(prev => prev.map((im, idx) => idx === i ? { ...im, uploading: false, imageUrl: url } : im));
        }
        if (url) {
          uploadedImages.push({ imageId: img.imageId || null, imageUrl: url, isMain: img.isMain });
        }
      }

      // 2. Gửi product data
      const productData = {
        ...form,
        shortDescription: form.shortDescription,
        fullDescription: fullDescription,
        price: parseFloat(form.price),
        salePrice: isSale && form.salePrice ? parseFloat(form.salePrice) : null,
        categoryId: form.categoryId || null,
        brandId: form.brandId || null,
        images: uploadedImages,
        variants: variants.length > 0
          ? variants.map(v => ({
              variantId: v.variantId || null,
              sku: v.sku,
              price: parseFloat(v.price || form.price),
              salePrice: (v.salePrice || (isSale && form.salePrice)) ? parseFloat(v.salePrice || form.salePrice) : null,
              stockQuantity: parseInt(v.stockQuantity) || 0,
              imageUrl: v.imageUrl || null,
              variantValues: v.variantValues,
            }))
          : [{
              // Sản phẩm đơn giản: tạo 1 default variant ẩn
              variantId: null,
              sku: `${(form.name || 'SP').toUpperCase().replace(/\s+/g, '-').slice(0, 20)}-DEFAULT`,
              price: parseFloat(form.price),
              salePrice: isSale && form.salePrice ? parseFloat(form.salePrice) : null,
              stockQuantity: parseInt(simpleStock) || 0,
              imageUrl: null,
              variantValues: [],
            }],
      };

      let result;
      if (isEditMode) {
        result = await dispatch(updateProduct({ id, data: productData }));
      } else {
        result = await dispatch(createProduct(productData));
      }

      const successMatch = isEditMode ? updateProduct : createProduct;

      if (successMatch.fulfilled.match(result)) {
        toast.success(isEditMode ? 'Cập nhật sản phẩm thành công!' : 'Tạo sản phẩm thành công!');
        setTimeout(() => navigate('/products'), 1500);
      } else {
        toast.error(result.payload || (isEditMode ? 'Cập nhật sản phẩm thất bại!' : 'Tạo sản phẩm thất bại!'));
      }
    } catch (err) {
      toast.error('Có lỗi xảy ra: ' + (err.message || 'Unknown'));
    }

    setLoading(false);
  };

  // === AI DESCRIPTION GENERATOR ===
  const getAIRequestPayload = () => {
    const selectedCategory = categories.find(c => String(c.categoryId) === String(form.categoryId));
    const selectedBrand = brands.find(b => String(b.brandId) === String(form.brandId));
    return {
      productName: form.name,
      categoryName: selectedCategory?.name || '',
      brandName: selectedBrand?.name || '',
      price: form.price ? parseFloat(form.price) : null,
    };
  };

  const handleGenerateAI = async (type = 'all') => {
    if (!form.name || form.name.trim().length < 3) {
      return toast.error('Vui lòng nhập tên sản phẩm (≥ 3 ký tự) trước khi sinh mô tả AI!');
    }
    setAiGenerating(type);
    try {
      const result = await dispatch(generateAIDescription(getAIRequestPayload()));
      if (generateAIDescription.fulfilled.match(result)) {
        const { shortDescription, fullDescription } = result.payload;
        if (type === 'all' || type === 'short') {
          setForm(prev => ({ ...prev, shortDescription: shortDescription || prev.shortDescription }));
        }
        if (type === 'all' || type === 'full') {
          setFullDescription(fullDescription || '');
        }
        toast.success('✨ AI đã sinh mô tả thành công!');
      } else {
        toast.error(result.payload || 'AI không thể sinh mô tả. Vui lòng thử lại!');
      }
    } catch (err) {
      toast.error('Lỗi kết nối AI: ' + (err.message || 'Unknown'));
    }
    setAiGenerating(false);
  };

  const inputCls = "w-full bg-surface-container border border-outline-variant/40 hover:border-outline-variant rounded-xl px-4 py-3.5 text-sm font-bold text-on-surface focus:ring-2 focus:ring-primary/40 outline-none transition-all placeholder:text-outline/50";
  const labelCls = "text-[10px] font-black uppercase tracking-widest text-on-surface-variant";
  const aiBtnCls = "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all border disabled:opacity-40 disabled:cursor-not-allowed ";

  return (
    <div className="max-w-5xl mx-auto pb-20 px-4 xl:px-8 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4 mt-6">
        <button onClick={() => navigate('/products')} className="w-10 h-10 rounded-xl bg-surface-container border border-outline-variant flex items-center justify-center hover:bg-surface-bright transition-colors">
          <MdArrowBack size={20} className="text-on-surface-variant" />
        </button>
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-on-surface tracking-tight">
            {isEditMode ? <>Chỉnh sửa <span className="text-primary">Sản phẩm</span></> : <>Thêm <span className="text-primary">Sản phẩm mới</span></>}
          </h1>
          <p className="text-on-surface-variant text-sm font-medium mt-1">
            {isEditMode ? 'Cập nhật lại thông tin, phân loại và hình ảnh của sản phẩm.' : 'Tạo sản phẩm mỹ phẩm với biến thể và hình ảnh đa dạng.'}
          </p>
        </div>
        {/* AI Generate All Button */}
        <button
          type="button"
          onClick={() => handleGenerateAI('all')}
          disabled={!!aiGenerating || !form.name || form.name.trim().length < 3}
          className={aiBtnCls + "bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 border-violet-400/30 text-violet-300 hover:from-violet-500/20 hover:to-fuchsia-500/20 hover:border-violet-400/50 hover:text-violet-200 !px-4 !py-2.5 !text-sm !rounded-xl shadow-lg shadow-violet-500/10"}
        >
          {aiGenerating === 'all' ? (
            <><ClipLoader size={14} color="#a78bfa" /> <span>Đang sinh...</span></>
          ) : (
            <><MdAutoAwesome size={18} className="text-violet-400" /> <span>AI Sinh mô tả</span></>
          )}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* === THÔNG TIN CƠ BẢN === */}
        <section className="bg-surface-container rounded-2xl p-6 md:p-8 border border-outline-variant shadow-xl space-y-6">
          <h2 className="text-lg font-black text-on-surface flex items-center gap-2 border-b border-outline-variant pb-4">📦 Thông tin cơ bản</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2 space-y-2">
              <label className={labelCls}>Tên sản phẩm *</label>
              <input className={inputCls} placeholder="VD: Son môi lì Maybelline Super Stay" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <label className={labelCls}>Giá gốc (VNĐ) *</label>
              <input className={inputCls} type="number" min="0" placeholder="299000" value={form.price} onChange={e => {
                const val = e.target.value;
                setForm({ ...form, price: val });
                if (isSale && discountPercent && val) {
                  const saleP = parseFloat(val) - (parseFloat(val) * (parseFloat(discountPercent) / 100));
                  setForm(prev => ({ ...prev, salePrice: Math.round(saleP) }));
                }
              }} required />
            </div>

            {/* Khuyến mãi Toggle */}
            <div className="md:col-span-2 flex flex-col gap-4 bg-primary/5 p-4 rounded-xl border border-primary/20">
              <div className="flex items-center gap-3">
                <input 
                  type="checkbox" 
                  id="isSale" 
                  checked={isSale} 
                  onChange={e => {
                    setIsSale(e.target.checked);
                    if (!e.target.checked) {
                      setForm(prev => ({ ...prev, salePrice: '' }));
                      setDiscountPercent('');
                    }
                  }} 
                  className="w-5 h-5 cursor-pointer accent-primary rounded" 
                />
                <label htmlFor="isSale" className="text-sm font-bold text-on-surface cursor-pointer select-none">Đang chạy khuyến mãi</label>
              </div>

              {isSale && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className={labelCls}>% Giảm giá</label>
                    <input 
                      className={inputCls} 
                      type="number" 
                      min="1" 
                      max="99" 
                      placeholder="VD: 20" 
                      value={discountPercent} 
                      onChange={e => {
                        const pct = e.target.value;
                        setDiscountPercent(pct);
                        if (pct && form.price) {
                          const priceNum = parseFloat(form.price);
                          const saleP = priceNum - (priceNum * (parseFloat(pct) / 100));
                          setForm(prev => ({ ...prev, salePrice: Math.round(saleP) }));
                        } else {
                          setForm(prev => ({ ...prev, salePrice: '' }));
                        }
                      }} 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelCls}>Giá khuyến mãi (VNĐ) *</label>
                    <input 
                      className={inputCls} 
                      type="number" 
                      min="0" 
                      placeholder="VD: 249000" 
                      value={form.salePrice} 
                      onChange={e => {
                        const val = e.target.value;
                        setForm(prev => ({ ...prev, salePrice: val }));
                        if (val && form.price) {
                          const priceNum = parseFloat(form.price);
                          const saleNum = parseFloat(val);
                          if (saleNum < priceNum) {
                            const pct = Math.round(((priceNum - saleNum) / priceNum) * 100);
                            setDiscountPercent(pct);
                          } else {
                            setDiscountPercent('');
                          }
                        }
                      }} 
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <label className={labelCls}>Danh mục</label>
              <select className={inputCls + " cursor-pointer"} value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })}>
                <option value="">-- Chọn danh mục --</option>
                {categories.map(c => <option key={c.categoryId} value={c.categoryId}>{c.parentName ? `  └ ${c.name}` : c.name}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className={labelCls}>Thương hiệu</label>
              <select className={inputCls + " cursor-pointer"} value={form.brandId} onChange={e => setForm({ ...form, brandId: e.target.value })}>
                <option value="">-- Chọn thương hiệu --</option>
                {brands.map(b => <option key={b.brandId} value={b.brandId}>{b.name}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className={labelCls}>Trạng thái</label>
              <select className={inputCls + " cursor-pointer"} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="ACTIVE">Đang bán</option>
                <option value="INACTIVE">Ngừng bán</option>
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <label className={labelCls}>Mô tả ngắn</label>
                <button
                  type="button"
                  onClick={() => handleGenerateAI('short')}
                  disabled={!!aiGenerating || !form.name || form.name.trim().length < 3}
                  className={aiBtnCls + "bg-violet-500/10 border-violet-400/20 text-violet-300 hover:bg-violet-500/20 hover:border-violet-400/40 hover:text-violet-200"}
                >
                  {aiGenerating === 'short' ? (
                    <><ClipLoader size={10} color="#a78bfa" /> <span>Đang sinh...</span></>
                  ) : (
                    <><MdAutoAwesome size={12} className="text-violet-400" /> AI sinh</>  
                  )}
                </button>
              </div>
              <span className={`text-[10px] font-bold ${(form.shortDescription?.length || 0) > 500 ? 'text-error' : 'text-on-surface-variant/50'}`}>{form.shortDescription?.length || 0}/500</span>
            </div>
            {aiGenerating === 'short' || aiGenerating === 'all' ? (
              <div className="w-full bg-surface-container border border-violet-400/20 rounded-xl px-4 py-3.5 space-y-2 animate-pulse">
                <div className="h-3 bg-violet-400/10 rounded w-3/4"></div>
                <div className="h-3 bg-violet-400/10 rounded w-full"></div>
                <div className="h-3 bg-violet-400/10 rounded w-1/2"></div>
              </div>
            ) : (
              <textarea className={inputCls + " resize-none leading-relaxed"} rows="3" placeholder="Mô tả ngắn gọn về sản phẩm (hiển thị ở trang tổng quan)..." maxLength={500} value={form.shortDescription} onChange={e => setForm({ ...form, shortDescription: e.target.value })} />
            )}
          </div>
        </section>

        {/* === MÔ TẢ ĐẦY ĐỦ (RICH TEXT) === */}
        <section className="bg-surface-container rounded-2xl p-6 md:p-8 border border-outline-variant shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-outline-variant pb-4">
            <h2 className="text-lg font-black text-on-surface flex items-center gap-2">📝 Mô tả đầy đủ</h2>
            <button
              type="button"
              onClick={() => handleGenerateAI('full')}
              disabled={!!aiGenerating || !form.name || form.name.trim().length < 3}
              className={aiBtnCls + "bg-violet-500/10 border-violet-400/20 text-violet-300 hover:bg-violet-500/20 hover:border-violet-400/40 hover:text-violet-200"}
            >
              {aiGenerating === 'full' ? (
                <><ClipLoader size={10} color="#a78bfa" /> <span>Đang sinh...</span></>
              ) : (
                <><MdAutoAwesome size={14} className="text-violet-400" /> AI sinh mô tả chi tiết</>  
              )}
            </button>
          </div>
          <p className="text-on-surface-variant text-xs font-medium -mt-2">Soạn mô tả chi tiết với hình ảnh, format text. Nội dung này hiển thị ở trang chi tiết sản phẩm.</p>
          {aiGenerating === 'full' || aiGenerating === 'all' ? (
            <div className="w-full bg-surface-container border border-violet-400/20 rounded-xl p-6 space-y-3 animate-pulse">
              <div className="h-4 bg-violet-400/10 rounded w-1/3"></div>
              <div className="h-3 bg-violet-400/10 rounded w-full"></div>
              <div className="h-3 bg-violet-400/10 rounded w-5/6"></div>
              <div className="h-3 bg-violet-400/10 rounded w-full"></div>
              <div className="h-4 bg-violet-400/10 rounded w-1/4 mt-4"></div>
              <div className="h-3 bg-violet-400/10 rounded w-4/5"></div>
              <div className="h-3 bg-violet-400/10 rounded w-3/4"></div>
              <div className="h-3 bg-violet-400/10 rounded w-5/6"></div>
              <div className="h-4 bg-violet-400/10 rounded w-1/3 mt-4"></div>
              <div className="h-3 bg-violet-400/10 rounded w-full"></div>
              <div className="h-3 bg-violet-400/10 rounded w-2/3"></div>
            </div>
          ) : (
            <div className="quill-wrapper">
              <ReactQuill
                ref={quillRef}
                theme="snow"
                value={fullDescription}
                onChange={setFullDescription}
                modules={quillModules}
                placeholder="Nhập mô tả chi tiết sản phẩm, có thể chèn ảnh..."
                style={{ minHeight: '250px' }}
              />
            </div>
          )}
        </section>

        {/* === HÌNH ẢNH === */}
        <section className="bg-surface-container rounded-2xl p-6 md:p-8 border border-outline-variant shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-outline-variant pb-4">
            <h2 className="text-lg font-black text-on-surface flex items-center gap-2">🖼️ Hình ảnh ({images.length})</h2>
            <button type="button" onClick={() => fileInputRef.current?.click()} className="bg-gradient-to-r from-primary/20 to-secondary/20 text-primary font-bold px-4 py-2 rounded-xl flex items-center gap-2 text-sm hover:from-primary/30 hover:to-secondary/30 transition-all border border-primary/20">
              <MdCloudUpload size={18} /> Chọn ảnh
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleSelectFiles} className="hidden" />
          </div>

          {images.length === 0 ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-outline-variant rounded-2xl py-16 flex flex-col items-center gap-4 cursor-pointer hover:border-primary/30 hover:bg-primary/5 transition-all group"
            >
              <div className="w-16 h-16 rounded-2xl bg-surface-container-highest flex items-center justify-center group-hover:scale-110 transition-transform">
                <MdCloudUpload size={32} className="text-on-surface-variant group-hover:text-primary transition-colors" />
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-on-surface">Kéo thả hoặc click để chọn ảnh</p>
                <p className="text-xs text-on-surface-variant mt-1">PNG, JPG, WEBP — Tối đa 10MB/ảnh</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {images.map((img, idx) => (
                <div key={idx} className={`relative group rounded-xl overflow-hidden border-2 transition-all aspect-square ${img.isMain ? 'border-primary shadow-lg shadow-primary/20' : 'border-outline-variant hover:border-outline-variant'}`}>
                  <img src={img.preview || img.imageUrl} className="w-full h-full object-cover" alt="" />

                  {/* Overlay */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button type="button" onClick={() => setMainImage(idx)} className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${img.isMain ? 'bg-primary text-on-primary-fixed' : 'bg-white/20 text-white hover:bg-primary hover:text-on-primary-fixed'}`}>
                      {img.isMain ? '⭐ Chính' : 'Đặt chính'}
                    </button>
                    <button type="button" onClick={() => removeImage(idx)} className="p-1.5 bg-error/80 rounded-lg text-white hover:bg-error transition-all">
                      <MdClose size={14} />
                    </button>
                  </div>

                  {/* Upload progress */}
                  {img.uploading && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <ClipLoader color="#FF87BC" size={24} />
                    </div>
                  )}

                  {/* Main badge */}
                  {img.isMain && (
                    <span className="absolute top-2 left-2 bg-primary text-on-primary-fixed text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md">Ảnh chính</span>
                  )}
                </div>
              ))}

              {/* Add more button */}
              <button type="button" onClick={() => fileInputRef.current?.click()} className="aspect-square rounded-xl border-2 border-dashed border-outline-variant flex flex-col items-center justify-center gap-2 hover:border-primary/30 hover:bg-primary/5 transition-all cursor-pointer">
                <MdAdd size={24} className="text-on-surface-variant" />
                <span className="text-[10px] font-bold text-on-surface-variant">Thêm ảnh</span>
              </button>
            </div>
          )}
        </section>

        {/* === BIẾN THỂ === */}
        <section className="bg-surface-container rounded-2xl p-6 md:p-8 border border-outline-variant shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-outline-variant pb-4">
            <h2 className="text-lg font-black text-on-surface flex items-center gap-2">🔀 Biến thể ({variants.length})</h2>
            <button type="button" onClick={addVariant} className="bg-surface-container-highest text-on-surface font-bold px-4 py-2 rounded-xl flex items-center gap-2 text-sm hover:bg-surface-bright transition-colors border border-outline-variant">
              <MdAdd size={18} /> Thêm biến thể
            </button>
          </div>

          {variants.length === 0 ? (
            <div className="space-y-4">
              {/* Ô nhập tồn kho cho sản phẩm đơn giản */}
              <div className="bg-surface-container-low/50 rounded-2xl p-5 border border-outline-variant">
                <div className="flex items-start gap-4">
                  <div className="flex-1 space-y-1.5">
                    <label className={labelCls}>Tồn kho</label>
                    <input
                      className={inputCls}
                      type="number"
                      min="0"
                      placeholder="VD: 100"
                      value={simpleStock}
                      onChange={e => setSimpleStock(e.target.value)}
                    />
                  </div>
                  <div className="flex-1 pt-5">
                    <p className="text-xs text-on-surface-variant/70 leading-relaxed">
                      Sản phẩm không có biến thể. Nếu cần phân loại (màu sắc, dung tích...) hãy thêm biến thể ở trên.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {variants.map((variant, vIdx) => (
                <div key={vIdx} className="bg-surface-container-low/50 rounded-2xl p-5 border border-outline-variant space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black text-primary">Biến thể #{vIdx + 1}</span>
                    <button type="button" onClick={() => removeVariant(vIdx)} className="p-1.5 hover:bg-error/10 rounded-lg text-on-surface-variant hover:text-error transition-all"><MdDelete size={18} /></button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="space-y-1.5">
                      <label className={labelCls}>SKU *</label>
                      <input className={inputCls} placeholder="VD: SON-DO-3.5G" value={variant.sku} onChange={e => updateVariant(vIdx, 'sku', e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <label className={labelCls}>Giá gốc (VNĐ) *</label>
                      <input className={inputCls} type="number" min="0" placeholder={form.price || "299000"} value={variant.price} onChange={e => updateVariant(vIdx, 'price', e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <label className={labelCls}>Giá KM (VNĐ)</label>
                      <input className={inputCls} type="number" min="0" placeholder={(isSale && form.salePrice) ? form.salePrice : "Theo giá tổng"} value={variant.salePrice || ''} onChange={e => updateVariant(vIdx, 'salePrice', e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <label className={labelCls}>Tồn kho</label>
                      <input className={inputCls} type="number" min="0" placeholder="100" value={variant.stockQuantity} onChange={e => updateVariant(vIdx, 'stockQuantity', e.target.value)} />
                    </div>
                  </div>

                  {/* Variant Image Upload */}
                  <div className="space-y-1.5">
                    <label className={labelCls}>Ảnh biến thể</label>
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-xl bg-surface-container-highest flex items-center justify-center border border-outline-variant flex-shrink-0 overflow-hidden">
                        {variant.imagePreview || variant.imageUrl ? (
                          <img src={variant.imagePreview || variant.imageUrl} className="w-full h-full object-cover" alt="" />
                        ) : (
                          <MdImage size={24} className="text-on-surface-variant" />
                        )}
                        {variant.imageUploading && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <ClipLoader color="#FF87BC" size={16} />
                          </div>
                        )}
                      </div>
                      <label className="bg-surface-container-highest text-on-surface font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm hover:bg-surface-bright transition-colors border border-outline-variant cursor-pointer">
                        <MdCloudUpload size={16} /> Chọn ảnh
                        <input type="file" accept="image/*" onChange={e => handleVariantImage(vIdx, e)} className="hidden" />
                      </label>
                      {variant.imageUrl && <span className="text-emerald-400 text-xs font-bold">✓ Đã upload</span>}
                    </div>
                  </div>

                  {/* Variant Values */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className={labelCls}>Thuộc tính biến thể</label>
                      <button type="button" onClick={() => addVariantValue(vIdx)} className="text-primary text-[11px] font-bold flex items-center gap-1 hover:underline"><MdAdd size={14} /> Thêm thuộc tính</button>
                    </div>
                    {variant.variantValues.map((vv, valIdx) => (
                      <div key={valIdx} className="flex items-center gap-3">
                        <div className="flex-1">
                          <input className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-lg px-3 py-2.5 text-sm text-on-surface outline-none focus:ring-2 focus:ring-primary/30 placeholder:text-outline/50" placeholder="VD: Màu sắc" value={vv.optionName} onChange={e => updateVariantValue(vIdx, valIdx, 'optionName', e.target.value)} list={`options-${vIdx}-${valIdx}`} />
                          <datalist id={`options-${vIdx}-${valIdx}`}>
                            {(Array.isArray(variantOptions) ? variantOptions : []).map(opt => <option key={opt.optionId} value={opt.name} />)}
                          </datalist>
                        </div>
                        <span className="text-on-surface-variant font-bold">=</span>
                        <div className="flex-1">
                          <input className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-lg px-3 py-2.5 text-sm text-on-surface outline-none focus:ring-2 focus:ring-primary/30 placeholder:text-outline/50" placeholder="VD: Đỏ tươi" value={vv.valueName} onChange={e => updateVariantValue(vIdx, valIdx, 'valueName', e.target.value)} />
                        </div>
                        {variant.variantValues.length > 1 && (
                          <button type="button" onClick={() => removeVariantValue(vIdx, valIdx)} className="p-1.5 hover:bg-error/10 rounded-lg text-on-surface-variant hover:text-error transition-all"><MdClose size={16} /></button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* === ACTIONS === */}
        <div className="flex items-center gap-4 justify-end">
          <button type="button" onClick={() => navigate('/products')} className="bg-surface-container border border-outline-variant text-on-surface font-bold px-8 py-3.5 rounded-xl hover:bg-surface-bright transition-colors active:scale-95 text-sm">Huỷ</button>
          <button type="submit" disabled={loading} className="bg-gradient-to-r from-primary to-secondary text-on-primary-fixed font-black px-10 py-3.5 rounded-xl shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all active:scale-95 text-sm border border-primary/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
            {loading ? <><ClipLoader color="#5c0036" size={16} /> Đang lưu...</> : (isEditMode ? 'Cập nhật sản phẩm' : 'Tạo sản phẩm')}
          </button>
        </div>
      </form>
    </div>
  );
}
