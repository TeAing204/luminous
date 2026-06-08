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

const ProductCard = ({ product }) => {
  // Gracefully handle undefined product (e.g. skeleton loading state can be later added)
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
    
    // Nếu sản phẩm có nhiều phân loại, chuyển hướng đến trang chi tiết để khách hàng chọn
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

  return (
    <div className="shadow-xl rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-2 hover:shadow-xl group">
      <div className="relative aspect-square bg-white flex items-center justify-center cursor-pointer" onClick={() => navigate(detailUrl)}>
        {hasDiscount && (
          <span className="absolute bg-(--main-color) z-10 top-4 left-4 text-white text-xs font-bold px-2 py-1 rounded-lg shadow-sm">
            {`- ${discountPercent}%`}
          </span>
        )}
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-contain p-4 mix-blend-multiply"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent 
                    opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none"></div>

        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center justify-end 
                    py-6 gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0">
          <Button
            variant="contained"
            sx={{ backgroundColor: "var(--main-color)", borderRadius: "40px", textTransform: "none", fontWeight: "bold", paddingX: 3 }}
            onClick={handleAddToCart}
            disabled={isAdding}
          >
            <FaCartPlus />
            <span className="ml-2">{isAdding ? 'Đang thêm...' : 'Thêm vào giỏ'}</span>
          </Button>

          <div className="flex items-center gap-3">
            <span 
              className={`p-2.5 transition-colors rounded-full cursor-pointer shadow-md ${isWishlisted ? 'bg-red-500 text-white' : 'bg-white text-black hover:bg-(--main-color) hover:text-white'}`} 
              onClick={handleToggleWishlist}
              title={isWishlisted ? "Xóa khỏi yêu thích" : "Thêm vào yêu thích"}
            >
              {isWishlisted ? <FaHeart /> : <FaRegHeart />}
            </span>
            <Link to={detailUrl} className="p-2.5 bg-white text-black hover:bg-(--main-color) hover:text-white transition-colors rounded-full cursor-pointer shadow-md" onClick={(e) => e.stopPropagation()}>
              <FaEye />
            </Link>
          </div>
        </div>
      </div>

      <div className="space-y-2 p-5 bg-white cursor-pointer" onClick={() => navigate(detailUrl)}>
        <h1 className="text-(--title-color) font-medium text-sm line-clamp-2 min-h-[40px] leading-snug" title={product.name}>
          {product.name}
        </h1>
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-lg font-extrabold text-(--main-color)">
              {formatCurrency(hasDiscount ? salePrice : price)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-gray-500 line-through decoration-gray-400">
                {formatCurrency(price)}
              </span>
            )}
            {!hasDiscount && <span className="text-xs h-[16px]"></span>}
          </div>
          <div className="flex text-amber-400 items-center gap-1">
            <span>
              <FaStar className="text-sm" />
            </span>
            <span className="text-gray-800 font-semibold text-sm">5.0</span>
            <span className="text-gray-500 text-xs">(0)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
