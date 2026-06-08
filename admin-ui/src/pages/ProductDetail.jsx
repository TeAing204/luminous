import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { MdArrowBack, MdClose, MdFullscreen, MdStar } from 'react-icons/md';
import { fetchProductById, setCurrentProduct } from '../store/slices/productSlice';
import { ClipLoader } from 'react-spinners';

// Swiper
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Thumbs, Pagination, Zoom, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/thumbs';
import 'swiper/css/pagination';
import 'swiper/css/zoom';
import 'swiper/css/effect-fade';

// Helper for price formatting
const formatPrice = (price) => {
  if (price === null || price === undefined) return '—';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

export default function ProductDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentProduct, loading } = useSelector(s => s.products);

  const [images, setImages] = useState([]);
  const [variants, setVariants] = useState([]);
  
  // Swiper states
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  useEffect(() => {
    dispatch(fetchProductById(id));
    return () => dispatch(setCurrentProduct(null));
  }, [dispatch, id]);

  useEffect(() => {
    if (currentProduct) {
      setImages(currentProduct.images?.length > 0
        ? currentProduct.images.map(i => ({ imageUrl: i.imageUrl, isMain: i.isMain }))
        : []
      );
      setVariants(currentProduct.variants || []);
    }
  }, [currentProduct]);

  const openLightbox = (idx) => {
    setLightboxIndex(idx);
    setLightboxOpen(true);
  };

  if (loading || !currentProduct) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <ClipLoader color="#FF87BC" size={40} />
          <p className="text-on-surface-variant font-medium text-sm">Đang tải sản phẩm...</p>
        </div>
      </div>
    );
  }

  // Derived calculations
  const totalStock = variants.reduce((sum, v) => sum + (v.stockQuantity || 0), 0);
  const hasSale = currentProduct.salePrice && currentProduct.salePrice < currentProduct.price;
  const discountPercent = hasSale 
    ? Math.round(((currentProduct.price - currentProduct.salePrice) / currentProduct.price) * 100)
    : 0;

  return (
    <div className="min-h-screen relative p-4 mx-auto space-y-10">
      
      {/* Top App Bar (Content Header) */}
      <header className="flex flex-col lg:flex-row lg:justify-between lg:items-center w-full py-4 border-b border-outline-variant gap-4">
        <div className="flex items-start lg:items-center gap-4 flex-1 min-w-0">
          <button onClick={() => navigate('/products')} className="shrink-0 w-10 h-10 rounded-xl bg-surface-container border border-outline-variant flex items-center justify-center hover:bg-surface-bright transition-colors">
            <MdArrowBack size={20} className="text-on-surface-variant" />
          </button>
          <div className="flex flex-col md:flex-row md:items-center gap-3 flex-1 min-w-0">
            <h1 className="font-['Inter'] font-bold tracking-tight text-on-surface text-xl md:text-2xl break-words">
              {currentProduct.name}
            </h1>
            <span className={`shrink-0 w-fit px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase ${currentProduct.status === 'ACTIVE' ? 'bg-primary/10 text-primary' : 'bg-surface-container-highest text-on-surface-variant'}`}>
              {currentProduct.status === 'ACTIVE' ? 'ĐANG BÁN' : 'NGỪNG BÁN'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {/* We can use these buttons later for actual actions */}
          <button className="px-6 py-2.5 bg-surface-container-highest text-primary font-bold rounded-xl hover:bg-surface-bright transition-all duration-300">Xóa</button>
          <button onClick={() => navigate(`/products/edit/${id}`)} className="px-6 py-2.5 bg-gradient-to-r from-[#ff87bc] to-[#ad89ff] text-on-primary-fixed font-bold rounded-xl shadow-lg hover:opacity-90 transition-all duration-300">Chỉnh sửa</button>
        </div>
      </header>

      {/* Dashboard Layout Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Gallery Section */}
          <section className="bg-surface-container rounded-xl p-6 overflow-hidden border border-outline-variant shadow-sm">
            {images.length === 0 ? (
              <div className="aspect-[16/9] rounded-xl bg-surface-container-low flex items-center justify-center border border-dashed border-outline-variant">
                <span className="text-on-surface-variant">Chưa có hình ảnh</span>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Main Swiper */}
                <div className="relative rounded-xl overflow-hidden border border-outline-variant bg-surface-container-low aspect-[16/9]">
                  <Swiper
                    modules={[Navigation, Thumbs, Pagination, Zoom, EffectFade]}
                    thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
                    navigation
                    pagination={{ clickable: true, dynamicBullets: true }}
                    zoom={{ maxRatio: 3 }}
                    effect="fade"
                    fadeEffect={{ crossFade: true }}
                    spaceBetween={0}
                    slidesPerView={1}
                    className="product-main-swiper w-full h-full"
                    style={{ '--swiper-navigation-color': '#FF87BC', '--swiper-pagination-color': '#FF87BC', '--swiper-navigation-size': '28px' }}
                  >
                    {images.map((img, idx) => (
                      <SwiperSlide key={idx}>
                        <div className="swiper-zoom-container relative w-full h-full flex items-center justify-center">
                          <img
                            src={img.imageUrl}
                            className="w-full h-full object-cover select-none"
                            alt={`Product Image ${idx + 1}`}
                            draggable={false}
                          />
                          {/* Overlay buttons */}
                          <div className="absolute top-3 right-3 flex items-center gap-2 z-10">
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); openLightbox(idx); }}
                              className="w-9 h-9 rounded-xl bg-black/50 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/70 transition-all hover:scale-110"
                              title="Xem toàn màn hình"
                            >
                              <MdFullscreen size={20} />
                            </button>
                          </div>
                          {/* Main badge */}
                          {img.isMain && (
                            <span className="absolute top-3 left-3 bg-primary text-on-primary-fixed text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-lg shadow-lg z-10 flex items-center gap-1">
                              <MdStar size={12} /> Ảnh chính
                            </span>
                          )}
                        </div>
                      </SwiperSlide>
                    ))}
                  </Swiper>
                </div>

                {/* Thumbnails Swiper */}
                <div className="relative">
                  <Swiper
                    modules={[Navigation, Thumbs]}
                    onSwiper={setThumbsSwiper}
                    spaceBetween={16}
                    slidesPerView="auto"
                    watchSlidesProgress
                    navigation
                    className="product-thumbs-swiper"
                    style={{ '--swiper-navigation-color': '#FF87BC', '--swiper-navigation-size': '18px' }}
                  >
                    {images.map((img, idx) => (
                      <SwiperSlide key={idx} style={{ width: '100px', height: '100px' }}>
                        <div className={`relative w-full h-full rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${img.isMain ? 'border-primary ring-offset-4 ring-offset-background' : 'border-transparent hover:border-outline'}`}>
                          <img src={img.imageUrl} className="w-full h-full object-cover" alt="" />
                        </div>
                      </SwiperSlide>
                    ))}
                  </Swiper>
                </div>
              </div>
            )}
          </section>

          {/* Product Info */}
          <section className="bg-surface-container rounded-xl p-8 space-y-6 border border-outline-variant shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-outline-variant/40 pb-6">
              <div className="space-y-1">
                <span className="text-primary font-bold text-xs tracking-widest uppercase">Thương hiệu: {currentProduct.brandName || 'N/A'}</span>
                <h2 className="text-2xl font-bold text-on-surface">{currentProduct.name}</h2>
                <p className="text-on-surface-variant">Danh mục: {currentProduct.categoryName || 'N/A'}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  {hasSale && (
                    <span className="block text-on-surface-variant line-through text-sm">{formatPrice(currentProduct.price)}</span>
                  )}
                  <span className="text-3xl font-black text-on-surface">{formatPrice(hasSale ? currentProduct.salePrice : currentProduct.price)}</span>
                </div>
                {hasSale && (
                  <div className="bg-primary/40 text-error px-3 py-1 rounded-lg font-bold">
                    -{discountPercent}%
                  </div>
                )}
              </div>
            </div>
            
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-on-surface-variant uppercase tracking-widest">Mô tả sản phẩm</h3>
              <p className="text-on-surface-variant leading-relaxed whitespace-pre-line">
                {currentProduct.description || 'Chưa có mô tả cho sản phẩm này.'}
              </p>
            </div>
          </section>

          {/* Variants Table */}
          <section className="bg-surface-container rounded-xl overflow-hidden border border-outline-variant shadow-sm">
            <div className="p-6 border-b border-outline-variant/20">
              <h3 className="text-lg font-bold text-on-surface">Danh sách Biến thể</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-surface-container-low text-on-surface-variant text-xs font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Hình ảnh</th>
                    <th className="px-6 py-4">Tên biến thể</th>
                    <th className="px-6 py-4">SKU</th>
                    <th className="px-6 py-4">Giá</th>
                    <th className="px-6 py-4">Tồn kho</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/10">
                  {variants.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-8 text-center text-on-surface-variant">Không có biến thể nào.</td>
                    </tr>
                  ) : (
                    variants.map((v, idx) => (
                      <tr key={idx} className="hover:bg-surface-bright transition-colors group">
                        <td className="px-6 py-4">
                          <div className="w-10 h-10 rounded overflow-hidden bg-surface-container-lowest border border-outline-variant">
                            {v.imageUrl ? <img src={v.imageUrl} className="w-full h-full object-cover" alt="" /> : <span className="w-full h-full flex items-center justify-center text-[10px] text-on-surface-variant">No Img</span>}
                          </div>
                        </td>
                        <td className="px-6 py-5 font-medium text-sm">
                          {v.variantValues?.map(vv => vv.valueName).join(' - ') || 'Mặc định'}
                        </td>
                        <td className="px-6 py-5 text-on-surface-variant text-sm font-mono">{v.sku}</td>
                        <td className="px-6 py-5 text-sm">{formatPrice(v.price)}</td>
                        <td className="px-6 py-5 text-sm">
                          <span className={`flex items-center gap-2 ${v.stockQuantity > 0 ? 'text-on-surface' : 'text-error'}`}>
                            <div className={`w-2 h-2 rounded-full ${v.stockQuantity > 0 ? 'bg-primary' : 'bg-error'}`}></div>
                            {v.stockQuantity > 0 ? `${v.stockQuantity} sản phẩm` : 'Hết hàng'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Summary Panel */}
          <div className="space-y-6">
            
            {/* Inventory Card */}
            <div className="bg-surface-container rounded-xl p-6 shadow-sm border border-outline-variant">
              <h4 className="text-sm font-bold text-on-surface-variant uppercase tracking-widest mb-4">Tóm tắt Tồn kho</h4>
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <div>
                    <span className="text-3xl font-black text-on-surface">{totalStock}</span>
                    <span className="text-on-surface-variant block text-xs">Tổng số sản phẩm</span>
                  </div>
                  {totalStock < 20 && totalStock > 0 && (
                    <div className="bg-tertiary-container/10 text-tertiary px-3 py-1 rounded-lg text-xs font-bold border border-tertiary/20">
                      Sắp hết hàng
                    </div>
                  )}
                  {totalStock === 0 && (
                    <div className="bg-error-container/10 text-error px-3 py-1 rounded-lg text-xs font-bold border border-error/20">
                      Hết hàng
                    </div>
                  )}
                </div>
                <div className="w-full h-2 bg-surface-container-low rounded-full overflow-hidden">
                  <div className={`h-full bg-gradient-to-r from-[#ff87bc] to-[#ad89ff] ${totalStock > 100 ? 'w-full' : `w-[${Math.max(0, (totalStock/100)*100)}%]`}`}></div>
                </div>
              </div>
            </div>

            {/* Sales Performance (Mock Data) */}
            <div className="bg-surface-container rounded-xl p-6 shadow-sm space-y-4 border border-outline-variant relative overflow-hidden">
              <h4 className="text-sm font-bold text-on-surface-variant uppercase tracking-widest flex items-center justify-between">
                Hiệu suất bán hàng
                <span className="text-[9px] font-normal bg-white/5 px-2 py-0.5 rounded text-outline-variant">MOCK DATA</span>
              </h4>
              <div className="grid grid-cols-2 gap-4 relative z-10">
                <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant">
                  <span className="text-on-surface-variant text-xs font-medium block">Đã bán</span>
                  <span className="text-xl font-bold">432</span>
                </div>
                <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant">
                  <span className="text-on-surface-variant text-xs font-medium block">Doanh thu</span>
                  <span className="text-xl font-bold text-primary">{formatPrice(29376000)}</span>
                </div>
              </div>
              <div className="pt-2 relative z-0">
                <img className="w-full h-16 object-cover rounded-lg opacity-40 grayscale mix-blend-screen" alt="sparkline chart" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBJhzyvZM16NpkMdnVipE6qLkCe_em53Ev4Xy9-5hn0poAvkmUGbCV3Ml0IannHbqmqhGrTTbOkSuSGBQeq_M_l3RzZiLlWfqK-OD1GPZYUVJ0x-5uwfcVsaPt2uXiy9MXgYdQlOzZA4vbK76EVlkx0ezbJciSoYryb_tDzZIT5XS_UWuCzG-2syhBtSpQ8Lz8xLH8pCMjDDGYLATwX-Ch9W-o6d_28JWeQojgw8k8Wil6qrWvAajRalnoHoxyyDTjHx6xrnIn3mXU"/>
              </div>
            </div>

          </div>

          {/* Metadata */}
          <div className="bg-surface-container rounded-xl p-6 shadow-sm border border-outline-variant">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">Ngày tạo</span>
                <span className="text-on-surface font-medium">{currentProduct.createdAt ? new Date(currentProduct.createdAt).toLocaleDateString() : 'N/A'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">Cập nhật cuối</span>
                <span className="text-on-surface font-medium">{currentProduct.updatedAt ? new Date(currentProduct.updatedAt).toLocaleDateString() : 'N/A'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">Hiển thị</span>
                <span className="text-secondary font-medium">{currentProduct.status === 'ACTIVE' ? 'Đang bật' : 'Đã ẩn'}</span>
              </div>
            </div>
          </div>

          {/* Ingredients/Tags (Mock Data based on HTML) */}
          <div className="bg-surface-container rounded-xl p-6 shadow-sm border border-outline-variant relative">
            <h4 className="text-sm font-bold text-on-surface-variant uppercase tracking-widest mb-4 flex items-center justify-between">
              Thành phần chính
              <span className="text-[9px] font-normal bg-white/5 px-2 py-0.5 rounded text-outline-variant">MOCK DATA</span>
            </h4>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1.5 bg-[#5e35b1]/20 text-[#ad89ff] rounded-lg text-xs font-semibold">Retinol</span>
              <span className="px-3 py-1.5 bg-[#5e35b1]/20 text-[#ad89ff] rounded-lg text-xs font-semibold">Hyaluronic Acid</span>
              <span className="px-3 py-1.5 bg-[#5e35b1]/20 text-[#ad89ff] rounded-lg text-xs font-semibold">Niacinamide</span>
              <span className="px-3 py-1.5 bg-[#5e35b1]/20 text-[#ad89ff] rounded-lg text-xs font-semibold">Peptides</span>
            </div>
          </div>

          {/* Review Summary (Mock Data based on HTML) */}
          <div className="bg-surface-container rounded-xl p-6 shadow-sm border border-outline-variant relative">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                Đánh giá
                <span className="text-[9px] font-normal bg-white/5 px-2 py-0.5 rounded text-outline-variant">MOCK DATA</span>
              </h4>
              <div className="flex items-center gap-1 text-primary">
                <MdStar className="text-primary drop-shadow-md" size={18} />
                <span className="font-bold">4.8</span>
                <span className="text-on-surface-variant text-xs">(124)</span>
              </div>
            </div>
            <div className="bg-surface-container-low rounded-xl p-4 border border-outline-variant/10 italic text-sm text-on-surface-variant relative">
              "My skin has never looked better. The texture change is noticeable within just two weeks of use. Highly recommend!"
              <div className="mt-2 not-italic font-bold text-xs text-on-surface">— Sarah M.</div>
            </div>
          </div>

        </div>
      </div>

      {/* LIGHTBOX MODAL */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          {/* Close button */}
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-6 right-6 z-50 w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-all hover:scale-110"
          >
            <MdClose size={28} />
          </button>

          {/* Image counter */}
          <div className="absolute top-6 left-6 z-50 bg-white/10 backdrop-blur-md text-white text-sm font-bold px-5 py-2.5 rounded-full tracking-widest">
            {lightboxIndex + 1} / {images.length}
          </div>

          {/* Lightbox Swiper */}
          <div className="w-full h-full max-w-[90vw] max-h-[90vh]" onClick={e => e.stopPropagation()}>
            <Swiper
              modules={[Navigation, Pagination, Zoom]}
              navigation
              pagination={{ clickable: true }}
              zoom={{ maxRatio: 5 }}
              initialSlide={lightboxIndex}
              onSlideChange={(swiper) => setLightboxIndex(swiper.activeIndex)}
              spaceBetween={20}
              slidesPerView={1}
              className="lightbox-swiper h-full"
              style={{ '--swiper-navigation-color': '#fff', '--swiper-pagination-color': '#FF87BC', '--swiper-navigation-size': '44px' }}
            >
              {images.map((img, idx) => (
                <SwiperSlide key={idx} className="flex items-center justify-center p-8">
                  <div className="swiper-zoom-container w-full h-full flex items-center justify-center">
                    <img
                      src={img.imageUrl}
                      className="max-w-full max-h-[85vh] object-contain rounded-2xl select-none"
                      alt={`Product Image ${idx + 1}`}
                      draggable={false}
                    />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      )}

      {/* Custom Swiper Styles */}
      <style>{`
        .product-main-swiper .swiper-button-next,
        .product-main-swiper .swiper-button-prev {
          background: rgba(0,0,0,0.4);
          backdrop-filter: blur(8px);
          width: 40px;
          height: 40px;
          border-radius: 12px;
          transition: all 0.2s;
          opacity: 0;
        }
        .product-main-swiper:hover .swiper-button-next,
        .product-main-swiper:hover .swiper-button-prev {
          opacity: 1;
        }
        .product-main-swiper .swiper-button-next:hover,
        .product-main-swiper .swiper-button-prev:hover {
          background: rgba(0,0,0,0.6);
          transform: scale(1.1);
        }
        .product-main-swiper .swiper-pagination-bullet {
          background: rgba(255,255,255,0.5);
          opacity: 1;
          width: 8px;
          height: 8px;
          transition: all 0.3s;
        }
        .product-main-swiper .swiper-pagination-bullet-active {
          background: #FF87BC;
          width: 24px;
          border-radius: 4px;
        }
        .product-thumbs-swiper .swiper-slide {
          opacity: 0.5;
          transition: opacity 0.3s;
        }
        .product-thumbs-swiper .swiper-slide-thumb-active {
          opacity: 1;
        }
        .product-thumbs-swiper .swiper-button-next,
        .product-thumbs-swiper .swiper-button-prev {
          background: rgba(0,0,0,0.5);
          backdrop-filter: blur(4px);
          width: 28px;
          height: 28px;
          border-radius: 8px;
        }
        .lightbox-swiper .swiper-slide {
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .lightbox-swiper .swiper-button-next,
        .lightbox-swiper .swiper-button-prev {
          background: rgba(255,255,255,0.05);
          backdrop-filter: blur(12px);
          width: 64px;
          height: 64px;
          border-radius: 50%;
          transition: all 0.2s;
        }
        .lightbox-swiper .swiper-button-next:hover,
        .lightbox-swiper .swiper-button-prev:hover {
          background: rgba(255,255,255,0.15);
          transform: scale(1.1);
        }
      `}</style>
    </div>
  );
}
