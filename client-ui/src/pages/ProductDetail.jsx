import { useEffect } from "react"
import { useParams } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { fetchProductById } from "../features/products/productSlice"
import { fetchRelatedProducts, clearRelated } from "../features/products/relatedProductsSlice"
import PageTitle from "../components/section/PageTitle"
import ProductGallery from "../features/products/ProductGellery"
import ProductOverView from "../features/products/ProductOverView"
import ProductReview from "../features/reviewProduct/ProductReview"
import ProductCard from "../features/products/ProductCard"
import AOS from "aos";
import "aos/dist/aos.css";
import { CircularProgress } from "@mui/material"
import { HiOutlineSparkles } from "react-icons/hi2"

const ProductDetail = () => {
  const { productId } = useParams();
  const dispatch = useDispatch();
  const { selectedProduct: product, loading, error } = useSelector((state) => state.products);
  const { items: relatedItems, loading: relatedLoading } = useSelector((state) => state.relatedProducts);

  useEffect(() => {
    if (productId) {
      dispatch(fetchProductById(productId));
      dispatch(fetchRelatedProducts({ productId: Number(productId), topK: 6 }));
    }
    return () => dispatch(clearRelated());
  }, [dispatch, productId]);

  useEffect(() => {
    AOS.init({
      duration: 1000, 
      once: true,   
    });
    window.scrollTo(0, 0);
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <CircularProgress sx={{ color: 'var(--main-color)' }} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20 text-red-500">
        <h2 className="text-2xl font-bold">Lỗi: {error}</h2>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="w-full">
        <div className='bg-(--main-color)/5 px-2 md:px-10 xl:px-30'>
          <PageTitle lable2={product.name}/>
        </div>
        <div className=" grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-x-14 my-10 px-2 md:px-10 xl:px-30">
            <div className="col-span-1 lg:col-span-12 xl:col-span-5" data-aos="fade-up-right">
                <ProductGallery images={product.images}/>
            </div>
            <div className="lg:col-span-12 xl:col-span-7" data-aos="fade-up-left">
                <ProductOverView product={product}/>
            </div>
        </div>

        {/* ── Có thể bạn cũng thích ── */}
        <div className="px-2 md:px-10 xl:px-30 mb-10" data-aos="fade-up">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-(--main-color) to-purple-500 flex items-center justify-center text-white shadow-md shadow-(--main-color)/30">
              <HiOutlineSparkles size={16} />
            </div>
            <h2 className="text-xl font-bold text-(--title-color)">Có thể bạn cũng thích</h2>
            <span className="ml-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-(--main-color)/10 text-(--main-color) rounded-full">AI</span>
          </div>

          {/* Skeleton loading */}
          {relatedLoading && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm animate-pulse">
                  <div className="bg-gray-200 h-44 w-full" />
                  <div className="p-3 space-y-2">
                    <div className="h-3 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Products */}
          {!relatedLoading && relatedItems.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {relatedItems.map((p) => (
                <ProductCard key={p.productId} product={p} />
              ))}
            </div>
          )}

          {/* Empty state */}
          {!relatedLoading && relatedItems.length === 0 && (
            <p className="text-sm text-gray-400 italic">Chưa có gợi ý phù hợp cho sản phẩm này.</p>
          )}
        </div>

        <div className="px-2 md:px-10 xl:px-30 mb-10" data-aos="fade-up">
          <ProductReview fullDescription={product.fullDescription} productId={product.productId} />
        </div>
    </div>
  )
}

export default ProductDetail
