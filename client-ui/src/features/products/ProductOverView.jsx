import { Button, Rating } from "@mui/material";
import { useState, useEffect } from "react";
import { CiShare2 } from "react-icons/ci";
import { FaCartPlus, FaCheckCircle, FaRegHeart, FaHeart } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { addToWishlist, removeFromWishlist, fetchWishlist } from "../../features/wishlist/wishlistSlice";
import NumberSpinner from "../../components/form/NumberSpinner";
import { IoMdFlash } from "react-icons/io";
import { MdOutlineLocalShipping } from "react-icons/md";
import { FiRefreshCw } from "react-icons/fi";
import { SiAdguard } from "react-icons/si";
import { useCart } from "../../hooks/useCart";
import { useNavigate } from "react-router-dom";
import formatCurrency from "../../utils/formatCurrency";
import { toast } from "react-hot-toast";

const ProductOverView = ({ product }) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [isAdding, setIsAdding] = useState(false);
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { isAuthenticated } = useSelector(state => state.auth);
  const { items: wishlistItems } = useSelector(state => state.wishlist);

  const isWishlisted = wishlistItems?.some(item => item.productId === product?.productId);

  useEffect(() => {
    setSelectedVariant(null);
    setSelectedOptions({});
    setQuantity(1);
  }, [product]);

  // Reset quantity khi đổi variant (tồn kho có thể khác)
  useEffect(() => {
    setQuantity(1);
  }, [selectedVariant]);

  if (!product) return null;

  const basePriceNum = Number(product.price);
  const baseSalePriceNum = product.salePrice != null ? Number(product.salePrice) : null;

  const originalPrice = selectedVariant ? Number(selectedVariant.price) : basePriceNum;

  let currentSalePrice = null;
  if (selectedVariant) {
    if (selectedVariant.salePrice != null) {
      currentSalePrice = Number(selectedVariant.salePrice);
    }
  } else {
    currentSalePrice = baseSalePriceNum;
  }

  const isSale = currentSalePrice != null && currentSalePrice < originalPrice;
  const displayPrice = isSale ? currentSalePrice : originalPrice;

  const hasDiscount = isSale;
  const discountPercent = (isSale && originalPrice > 0)
    ? Math.round(((originalPrice - currentSalePrice) / originalPrice) * 100)
    : 0;

  const stockCount = selectedVariant ? selectedVariant.stockQuantity : product.totalStock;

  // Group variant options for display (e.g., all available sizes)
  const variantOptions = {};
  product.variants?.forEach(v => {
    v.variantValues?.forEach(vv => {
      const optName = vv.optionName || (vv.option && vv.option.name) || vv.name || "Tùy chọn";
      const valName = vv.valueName || vv.value || "Default";

      if (!variantOptions[optName]) variantOptions[optName] = new Set();
      variantOptions[optName].add(valName);
    });
  });

  const totalOptionsCount = Object.keys(variantOptions).length;

  const handleVariantSelect = (optionName, valueName) => {
    const newSelectedOptions = { ...selectedOptions, [optionName]: valueName };
    setSelectedOptions(newSelectedOptions);

    if (Object.keys(newSelectedOptions).length === totalOptionsCount) {
      const found = product.variants.find(v => {
        const vValues = v.variantValues || [];
        // Kiểm tra xem biến thể này có chứa tất cả cấc lựa chọn của người dùng hay không
        return Object.entries(newSelectedOptions).every(([optK, optV]) => {
          return vValues.some(vv => {
            const currentOpt = vv.optionName || (vv.option && vv.option.name) || vv.name || "Tùy chọn";
            const currentVal = vv.valueName || vv.value || "Default";
            return currentOpt === optK && currentVal === optV;
          });
        });
      });
      setSelectedVariant(found || null);
    } else {
      setSelectedVariant(null);
    }
  };

  const isFullySelected = totalOptionsCount === 0 || selectedVariant !== null;

  // Xử lý thêm vào giỏ hàng với feedback thực tế
  const handleAddToCart = async () => {
    if (!isFullySelected || stockCount <= 0 || isAdding) return;

    setIsAdding(true);
    try {
      const result = await addToCart(product, selectedVariant, quantity);
      if (result?.success) {
        toast.success('Thêm vào giỏ thành công!');
      } else {
        toast.error(result?.message || 'Thêm vào giỏ thất bại!');
      }
    } catch {
      toast.error('Đã xảy ra lỗi, vui lòng thử lại!');
    } finally {
      setIsAdding(false);
    }
  };

  // Xử lý mua ngay: thêm giỏ rồi chuyển đến trang checkout
  const handleBuyNow = async () => {
    if (!isFullySelected || stockCount <= 0 || isAdding) return;

    setIsAdding(true);
    try {
      const result = await addToCart(product, selectedVariant, quantity);
      if (result?.success) {
        navigate('/cart');
      } else {
        toast.error(result?.message || 'Thêm vào giỏ thất bại!');
      }
    } catch {
      toast.error('Đã xảy ra lỗi, vui lòng thử lại!');
    } finally {
      setIsAdding(false);
    }
  };

  const handleToggleWishlist = () => {
    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập để thêm vào yêu thích!');
      return;
    }
    if (isWishlisted) {
      dispatch(removeFromWishlist(product.productId)).then(() => {
        toast.success('Đã xóa khỏi yêu thích!');
      });
    } else {
      dispatch(addToWishlist(product.productId)).then(() => {
        toast.success('Đã thêm vào yêu thích!');
        dispatch(fetchWishlist()); // Cập nhật lại list sau khi thêm
      });
    }
  };



  return (
    <div className="w-full">
      <div className="flex items-center justify-between">
        <h1 className="font-semibold text-(--main-color) tracking-wider uppercase text-sm">
          {product.categoryName || "DANH MỤC"}
        </h1>
        <div>
          <CiShare2 className="text-4xl text-(--main-color) rounded-full hover:bg-(--main-color) hover:text-white transition-all p-2 duration-200 cursor-pointer" />
        </div>
      </div>

      <div className="flex items-center gap-3 my-3">
        <h1 className="text-2xl md:text-3xl font-bold text-(--title-color) leading-tight">
          {product.name}
        </h1>
        {(product.status === 'OUT_OF_STOCK' || (isFullySelected && stockCount <= 0)) && (
          <span className="bg-red-500 text-white px-3 py-1 text-xs font-bold rounded uppercase">
            Hết Hàng
          </span>
        )}
      </div>

      <div className="py-1 flex items-center gap-x-2">
        <Rating name="read-only" value={product.averageRating || 0} readOnly size="small" precision={0.5} />
        <span className="font-semibold text-gray-700">{product.averageRating?.toFixed(1) || "0.0"}</span>
        <span className="text-gray-400 text-sm mx-4 underline">
          {product.reviewCount || 0} Đánh giá
        </span>
      </div>

      <div className="bg-(--main-color)/5 border border-(--main-color)/10 rounded-2xl p-6 my-6 space-y-4">
        <div className="flex items-center gap-4">
          <span className="text-3xl font-extrabold text-(--main-color)">
            {formatCurrency(displayPrice)}
          </span>
          {isSale && (
            <span className="text-xl font-medium text-gray-400 line-through">
              {formatCurrency(originalPrice)}
            </span>
          )}
        </div>

        {isSale && (
          <div className="px-3 py-2 font-bold text-xs text-white bg-(--main-color) w-fit rounded-sm uppercase tracking-tighter">
            Tiết kiệm {discountPercent}%
          </div>
        )}

        <div className="flex items-center gap-2 pt-2">
          <FaCheckCircle className={stockCount > 0 ? "text-green-500" : "text-red-500"} />
          <span className={`text-base font-bold ${stockCount > 0 ? "text-gray-700" : "text-red-500"}`}>
            {stockCount > 0 ? "Còn hàng" : "Hết hàng"}
          </span>
          <span className="text-gray-500 text-sm">({stockCount} sản phẩm sẵn có)</span>
        </div>
      </div>

      <div className="my-4 text-gray-600 leading-relaxed text-base line-clamp-4">
        {product.shortDescription || product.description || "Chưa có mô tả cho sản phẩm này."}
      </div>

      {/* Dynamic Variant Selectors */}
      {Object.entries(variantOptions).map(([optionName, values]) => (
        <div key={optionName} className="py-3 space-y-3">
          <h4 className="text-(--title-color) font-bold text-lg">{optionName}:</h4>
          <div className="flex flex-wrap gap-2">
            {[...values].map(val => {
              const isSelected = selectedOptions[optionName] === val;
              return (
                <button
                  key={val}
                  onClick={() => handleVariantSelect(optionName, val)}
                  className={`px-4 py-2 rounded-xl font-medium border-2 transition-all duration-200
                    ${isSelected
                      ? "border-(--main-color) bg-(--main-color) text-white shadow-md"
                      : "border-gray-200 text-gray-600 hover:border-(--main-color)/50 hover:bg-(--main-color)/5"}
                  `}
                >
                  {val}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div className="py-4 space-y-3">
        <h4 className="text-(--title-color) font-bold text-lg">Số lượng:</h4>
        <div className="w-32">
          <NumberSpinner
            value={quantity}
            onChange={(val) => setQuantity(val)}
            min={1}
            max={stockCount || 1}
          />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-6">
        <Button
          variant="contained"
          disabled={!isFullySelected || stockCount <= 0 || isAdding}
          onClick={handleAddToCart}
          sx={{
            bgcolor: 'var(--main-color)',
            flex: 2,
            height: '50px',
            borderRadius: '8px',
            fontSize: '1rem',
            fontWeight: 'bold',
            textTransform: 'none',
            '&:hover': { bgcolor: 'var(--main-color)', opacity: 0.9 },
            '&.Mui-disabled': {
              backgroundColor: '#e5e7eb',
              color: '#9ca3af',
            }
          }}
        >
          <FaCartPlus className="mr-2" />
          <span>{!isFullySelected ? 'Vui lòng chọn Phân loại' : (isAdding ? 'Đang thêm...' : 'Thêm vào giỏ hàng')}</span>
        </Button>
        <Button
          variant="outlined"
          disabled={!isFullySelected || stockCount <= 0 || isAdding}
          onClick={handleBuyNow}
          sx={{
            borderColor: 'var(--main-color)',
            color: 'var(--main-color)',
            flex: 1,
            height: '50px',
            borderRadius: '8px',
            fontWeight: 'bold',
            textTransform: 'none',
            '&:hover': { borderColor: 'var(--main-color)', bgcolor: 'var(--main-color)/5' },
            '&.Mui-disabled': {
              borderColor: '#e5e7eb',
              color: '#9ca3af',
            }
          }}
        >
          <IoMdFlash className="mr-1" />
          <span>{isAdding ? 'Đang xử lý...' : 'Mua ngay'}</span>
        </Button>
        <button
          onClick={handleToggleWishlist}
          className={`p-3 border-2 rounded-lg transition-all ${isWishlisted ? 'border-red-500 text-red-500 bg-red-50' : 'border-gray-200 text-gray-400 hover:border-(--main-color) hover:text-(--main-color)'}`}
        >
          {isWishlisted ? <FaHeart className="text-2xl" /> : <FaRegHeart className="text-2xl" />}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-gray-100 pt-8 mt-4">
        <div className="flex items-center gap-4 group cursor-default">
          <div className="w-12 h-12 flex items-center justify-center bg-(--main-color)/10 rounded-full group-hover:scale-110 transition-transform">
            <MdOutlineLocalShipping className="text-(--main-color) text-2xl" />
          </div>
          <div className="flex flex-col">
            <span className="text-(--title-color) font-bold text-sm">Miễn phí ship</span>
            <span className="text-gray-400 text-xs text-nowrap">Đơn từ 200k</span>
          </div>
        </div>
        <div className="flex items-center gap-4 group cursor-default">
          <div className="w-12 h-12 flex items-center justify-center bg-(--main-color)/10 rounded-full group-hover:scale-110 transition-transform">
            <FiRefreshCw className="text-(--main-color) text-2xl" />
          </div>
          <div className="flex flex-col">
            <span className="text-(--title-color) font-bold text-sm">30 Ngày đổi trả</span>
            <span className="text-gray-400 text-xs">An tâm mua sắm</span>
          </div>
        </div>
        <div className="flex items-center gap-4 group cursor-default">
          <div className="w-12 h-12 flex items-center justify-center bg-(--main-color)/10 rounded-full group-hover:scale-110 transition-transform">
            <SiAdguard className="text-(--main-color) text-2xl" />
          </div>
          <div className="flex flex-col">
            <span className="text-(--title-color) font-bold text-sm">Bảo hành 1 năm</span>
            <span className="text-gray-400 text-xs">Chính hãng 100%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductOverView;

