import { Button } from "@mui/material";
import { FaCartPlus, FaEye, FaRegHeart, FaStar, FaHeart } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addToWishlist, removeFromWishlist, fetchWishlist } from "../../features/wishlist/wishlistSlice";
import { useState } from "react";
import { useCart } from "../../hooks/useCart";
import { toast } from "react-hot-toast";

const formatCurrency = (value) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
};

const ProductListCard = ({ product }) => {
  if (!product) return null;

  const price = Number(product.price);
  const salePrice = product.salePrice != null ? Number(product.salePrice) : null;

  const hasDiscount = salePrice != null && salePrice < price;
  const discountPercent = hasDiscount
    ? Math.round(((price - salePrice) / price) * 100)
    : 0;

  const imageUrl = product.images && product.images.length > 0
    ? product.images[0].imageUrl
    : "https://via.placeholder.com/300?text=No+Image";

  const detailUrl = `/products/${product.productId}`;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { isAuthenticated } = useSelector(state => state.auth);
  const { items: wishlistItems } = useSelector(state => state.wishlist);
  const { addToCart } = useCart();
  const [isAdding, setIsAdding] = useState(false);

  const isWishlisted = wishlistItems?.some(item => item.productId === product?.productId);

  const handleToggleWishlist = (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập để lưu!');
      return;
    }
    if (isWishlisted) {
      dispatch(removeFromWishlist(product.productId)).then(() => {
        toast.success('Đã xóa khỏi yêu thích!');
      });
    } else {
      dispatch(addToWishlist(product.productId)).then(() => {
        toast.success('Đã thêm vào yêu thích!');
        dispatch(fetchWishlist());
      });
    }
  };

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    if (isAdding) return;
    
    if (product.variants && product.variants.length > 0) {
        toast('Vui lòng chọn phân loại sản phẩm', { icon: 'ℹ️' });
        navigate(detailUrl);
        return;
    }
    
    setIsAdding(true);
    
    try {
        const result = await addToCart(product, null, 1);
        if (result?.success) {
            toast.success("Thêm vào giỏ thành công!");
        } else {
            if (result?.message?.includes("Vui lòng chọn")) {
                navigate(detailUrl);
                toast.error("Vui lòng chọn phân loại sản phẩm");
            } else {
                toast.error(result?.message || "Thêm vào giỏ thất bại!");
            }
        }
    } catch {
        toast.error("Đã xảy ra lỗi!");
    } finally {
        setIsAdding(false);
    }
  };

  // Lấy mô tả tóm tắt nếu có
  const shortDesc = product.shortDescription || product.description || "Chưa có mô tả cho sản phẩm này.";

  return (
    <div className="shadow-md rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl bg-white flex flex-col sm:flex-row group border border-gray-100">
      {/* Hình ảnh */}
      <div 
        className="relative sm:w-1/3 md:w-1/4 lg:w-1/4 min-h-[200px] flex items-center justify-center cursor-pointer p-4 bg-gray-50 shrink-0" 
        onClick={() => navigate(detailUrl)}
      >
        {hasDiscount && (
          <span className="absolute bg-(--main-color) z-10 top-4 left-4 text-white text-xs font-bold px-2 py-1 rounded-lg shadow-sm">
            {`- ${discountPercent}%`}
          </span>
        )}
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
      </div>

      {/* Chi tiết nội dung */}
      <div className="p-5 flex flex-col justify-between flex-1 cursor-pointer" onClick={() => navigate(detailUrl)}>
        <div>
            <div className="flex justify-between items-start mb-2 gap-4">
                <h1 className="text-(--title-color) font-semibold text-lg md:text-xl line-clamp-2 hover:text-(--main-color) transition-colors" title={product.name}>
                {product.name}
                </h1>
                <div className="flex text-amber-400 items-center gap-1 shrink-0">
                    <FaStar className="text-sm" />
                    <span className="text-gray-800 font-semibold text-sm">5.0</span>
                    <span className="text-gray-500 text-xs">(0)</span>
                </div>
            </div>
            
            <div className="flex flex-col mb-4">
                <span className="text-xl md:text-2xl font-extrabold text-(--main-color)">
                {formatCurrency(hasDiscount ? salePrice : price)}
                </span>
                {hasDiscount && (
                <span className="text-sm text-gray-500 line-through decoration-gray-400">
                    {formatCurrency(price)}
                </span>
                )}
            </div>

            <p className="text-sm text-gray-600 line-clamp-2 md:line-clamp-3 mb-6">
                {shortDesc}
            </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 mt-auto">
          <Button
            variant="contained"
            sx={{ backgroundColor: "var(--main-color)", borderRadius: "8px", textTransform: "none", fontWeight: "bold", paddingX: 3, paddingY: 1 }}
            onClick={handleAddToCart}
            disabled={isAdding}
          >
            <FaCartPlus />
            <span className="ml-2">{isAdding ? 'Đang thêm...' : 'Thêm vào giỏ'}</span>
          </Button>

          <span 
            className={`p-2.5 transition-colors rounded-lg cursor-pointer border shadow-sm ${isWishlisted ? 'bg-red-50 text-red-500 border-red-100' : 'bg-white text-gray-600 border-gray-200 hover:bg-(--main-color) hover:text-white hover:border-(--main-color)'}`} 
            onClick={handleToggleWishlist}
            title={isWishlisted ? "Xóa khỏi yêu thích" : "Thêm vào yêu thích"}
          >
            {isWishlisted ? <FaHeart className="text-red-500" /> : <FaRegHeart />}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ProductListCard;
