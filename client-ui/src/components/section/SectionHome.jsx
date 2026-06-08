import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import { Button } from '@mui/material';
import { FaArrowRight, FaCheckCircle } from "react-icons/fa";
import { IoStar } from "react-icons/io5";
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchFeaturedProducts } from '../../features/products/productSlice';
import { fetchActiveBanners } from '../../features/banner/bannerSlice';
import AOS from "aos";
import "aos/dist/aos.css";

const formatCurrency = (value) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);

const SectionHome = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { featuredProducts, featuredLoading } = useSelector(state => state.products);
  const { items: banners } = useSelector(state => state.banner);

  useEffect(() => {
    AOS.init({ duration: 1000, once: true });
    dispatch(fetchFeaturedProducts());
    dispatch(fetchActiveBanners());
  }, [dispatch]);

  return (
    <div>
      <Swiper
        spaceBetween={30}
        centeredSlides={true}
        autoplay={{ delay: 4000, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        modules={[Autoplay, Pagination]}
        className="mySwiper "
      >
        {/* Slide 1: Featured Products */}
        <SwiperSlide key="featured-products-slide">
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-8 py-8 items-center'>
            <div className='flex flex-col justify-center md:space-y-7 space-y-5 text-center md:text-start' data-aos="fade-up-right">
              <div className='text-sm font-semibold text-(--main-color) w-fit bg-(--main-color)/5 px-4 py-2 rounded-2xl'>Featured Collection</div>
              <h1 className='lg:text-5xl md:text-4xl text-3xl font-semibold'>Sản phẩm nổi bật</h1>
              <h3 className='text-base font-(--font-roboto) text-gray-600'>Những sản phẩm được chọn lọc kỹ lưỡng, mang đến phong cách hiện đại và chất lượng vượt trội cho bạn.</h3>
              <div>
                <Button
                  variant='contained'
                  size='large'
                  sx={{ bgcolor: 'var(--main-color)' }}
                  onClick={() => navigate('/products')}
                >
                  <span className='mr-2'>Khám phá ngay</span> <FaArrowRight />
                </Button>
              </div>
            </div>
            <div className='grid grid-cols-2 gap-4' data-aos="fade-up-left">
              {featuredProducts.length > 0 ? (
                featuredProducts.slice(0, 4).map(product => {
                  const imageUrl = product.images?.[0]?.imageUrl || './product-1.webp';
                  const price = Number(product.price);
                  const salePrice = product.salePrice != null ? Number(product.salePrice) : null;
                  const hasDiscount = salePrice != null && salePrice < price;
                  return (
                    <div
                      key={product.productId}
                      className='flex flex-col items-center rounded-xl shadow-2xl cursor-pointer hover:-translate-y-1 transition-transform bg-white overflow-hidden'
                      onClick={() => navigate(`/products/${product.productId}`)}
                    >
                      <div className='w-full aspect-square flex items-center justify-center p-3 bg-white'>
                        <img src={imageUrl} alt={product.name} className='max-w-full max-h-full object-contain' />
                      </div>
                      <div className='text-(--main-color) flex flex-col items-center font-semibold border-t border-gray-200 w-full py-3 px-2'>
                        <span className='text-xs text-gray-700 line-clamp-1 text-center'>{product.name}</span>
                        <span className='text-base font-bold'>
                          {formatCurrency(hasDiscount ? salePrice : price)}
                        </span>
                        {hasDiscount && (
                          <span className='text-xs text-gray-400 line-through'>{formatCurrency(price)}</span>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                // Skeleton placeholders
                [1, 2, 3, 4].map(i => (
                  <div key={i} className='flex flex-col items-center rounded-xl shadow-lg bg-gray-100 animate-pulse'>
                    <div className='w-full aspect-square bg-gray-200 rounded-t-xl' />
                    <div className='w-full py-4 px-4 space-y-2'>
                      <div className='h-3 bg-gray-200 rounded w-3/4 mx-auto' />
                      <div className='h-4 bg-gray-200 rounded w-1/2 mx-auto' />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </SwiperSlide>

        {/* Các banner động từ CMS */}
        {banners && banners.length > 0 ? (
          banners.map((banner, index) => (
            <SwiperSlide className='h-full m-auto' key={`banner-${banner.id}`}>
              <div className='grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-8 py-8 items-center'>
                <div className='m-auto md:space-y-7 space-y-5 text-center md:text-start'>
                  <div className='text-sm font-semibold text-(--main-color) w-fit bg-(--main-color)/5 px-4 py-2 rounded-2xl'>
                    Chiến dịch đặc biệt
                  </div>
                  <h1 className='lg:text-5xl md:text-4xl text-3xl font-semibold'>{banner.title}</h1>
                  <h3 className='text-base font-(--font-roboto) text-gray-600'>
                    Cơ hội sở hữu những sản phẩm chất lượng với mức giá ưu đãi chưa từng có. Hãy khám phá ngay!
                  </h3>
                  <div>
                    <Button
                      variant='contained'
                      size='large'
                      sx={{ bgcolor: 'var(--main-color)' }}
                      onClick={() => navigate(banner.linkUrl || '/products')}
                    >
                      <span className='mr-2'>Khám phá</span> <FaArrowRight />
                    </Button>
                  </div>
                </div>
                <div className='relative'>
                  <img src={banner.imageUrl} alt={banner.title} className='rounded-2xl w-full h-auto object-cover' style={{ maxHeight: '400px' }} />
                </div>
              </div>
            </SwiperSlide>
          ))
        ) : (
          // Fallback tĩnh khi không có banner nào
          [
            <SwiperSlide key="static-banner-1">
              <div className='grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-8 py-8 items-center'>
                <div className='m-auto md:space-y-7 space-y-5 text-center md:text-start'>
                  <div className='text-sm font-semibold text-(--main-color) w-fit bg-(--main-color)/5 px-4 py-2 rounded-2xl'>Ưu đãi đặc biệt</div>
                  <h1 className='lg:text-5xl md:text-4xl text-3xl font-semibold'>Giảm giá lên đến 50%</h1>
                  <h3 className='text-base font-(--font-roboto) text-gray-600'>Cơ hội sở hữu những sản phẩm chất lượng với mức giá ưu đãi chưa từng có. Nhanh tay trước khi hết hàng!</h3>
                  <div>
                    <Button variant='contained' size='large' sx={{ bgcolor: 'var(--main-color)' }} onClick={() => navigate('/products')}>
                      <span className='mr-2'>Mua sắm ngay</span> <FaArrowRight />
                    </Button>
                  </div>
                </div>
                <div className='relative'>
                  <div className='absolute w-20 h-20 bg-(--main-color) text-white rounded-full top-4 right-4 flex flex-col items-center justify-center z-10'>
                    <span className='text-2xl font-semibold'>50%</span>
                    <span className='text-lg font-medium'>OFF</span>
                  </div>
                  <img src="./product-8.webp" alt="Sale" className='rounded-2xl' />
                </div>
              </div>
            </SwiperSlide>,

            <SwiperSlide key="static-banner-2">
              <div className='grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-8 py-8 items-center'>
                <div className='m-auto md:space-y-7 space-y-5 text-center md:text-start'>
                  <div className='text-sm font-semibold text-(--main-color) w-fit bg-(--main-color)/5 px-4 py-2 rounded-2xl'>Cam kết chất lượng</div>
                  <h1 className='lg:text-5xl md:text-4xl text-3xl font-semibold'>Chất lượng hàng đầu</h1>
                  <h3 className='text-base font-(--font-roboto) text-gray-600'>Chúng tôi cam kết mang đến những sản phẩm được chọn lọc kỹ lưỡng với chất lượng tốt nhất.</h3>
                  <div>
                    <Button variant='contained' size='large' sx={{ bgcolor: 'var(--main-color)' }} onClick={() => navigate('/products')}>
                      <span className='mr-2'>Khám phá</span> <FaArrowRight />
                    </Button>
                  </div>
                  <div className='space-y-2 lg:space-y-4 flex flex-col items-center md:items-start'>
                    <div className='flex items-center gap-2'>
                      <FaCheckCircle className='text-xl text-(--main-color)' />
                      <span className='text-base font-semibold'>Chất liệu cao cấp</span>
                    </div>
                    <div className='flex items-center gap-2'>
                      <FaCheckCircle className='text-xl text-(--main-color)' />
                      <span className='text-base font-semibold'>Thiết kế hiện đại</span>
                    </div>
                    <div className='flex items-center gap-2'>
                      <FaCheckCircle className='text-xl text-(--main-color)' />
                      <span className='text-base font-semibold'>Bảo hành chính hãng</span>
                    </div>
                  </div>
                </div>
                <div className='relative'>
                  <div className='absolute bg-(--main-color) text-white rounded-4xl top-4 left-4 flex items-center justify-center gap-2 px-4 py-1 z-10'>
                    <span className='text-xl'><IoStar /></span>
                    <span className='text-lg font-semibold'>Featured</span>
                  </div>
                  <img src="./product-8.webp" alt="Featured" className='rounded-2xl' />
                </div>
              </div>
            </SwiperSlide>
          ]
        )}
      </Swiper>
    </div>
  )
}

export default SectionHome