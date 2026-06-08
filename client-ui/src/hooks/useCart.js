import { useCallback, useRef, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addToLocalCart, addToServerCart } from "../features/cart/cartSlice";

// Hàm Debounce phòng chống click Spam sập web (giới hạn 500ms 1 lượt)
function debounce(func, timeout = 500) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => func(...args), timeout);
  };
}

export const useCart = () => {
    const dispatch = useDispatch();
    const { data: cartData, status: cartStatus, error: cartError } = useSelector(state => state.cart);
    const { isAuthenticated } = useSelector(state => state.auth);

    // Dùng useRef để giữ logic ổn định qua các lần re-render
    const addToCartLogic = useRef();
    addToCartLogic.current = async (product, variant, quantity) => {
        if (!product) return { success: false, message: "Không tìm thấy sản phẩm" };

        // Hỗ trợ sản phẩm KHÔNG có variant — tạo variant ảo từ product data
        const effectiveVariant = variant || {
            variantId: product.productId || product.id,
            id: product.productId || product.id,
            price: product.salePrice || product.price,
            imageUrl: product.images?.[0]?.imageUrl || "",
            sku: product.name,
        };

        // Dữ liệu dùng tạm ở Front-end khi chưa login (offline mode)
        const productDataLocal = {
             productId: product.productId || product.id,
             productName: product.name,
             imageUrl: effectiveVariant.imageUrl || (product.images && product.images[0]?.imageUrl) || "",
             variantName: effectiveVariant.sku || "N/A"
        };

        const payload_API = { 
             variantId: effectiveVariant.variantId || effectiveVariant.id, 
             quantity 
        };
        
        const payload_LOCAL = { 
             variantId: effectiveVariant.variantId || effectiveVariant.id, 
             quantity, 
             price: effectiveVariant.salePrice || effectiveVariant.price || product.salePrice || product.price, 
             productData: productDataLocal 
        };
        
        try {
            if (isAuthenticated) {
                 // Đã đăng nhập -> Đẩy API lên database (cookie JWT tự đính kèm)
                 await dispatch(addToServerCart(payload_API)).unwrap();
            } else {
                 // Chưa đăng nhập -> Lưu LocalStorage
                 dispatch(addToLocalCart(payload_LOCAL));
            }
            return { success: true };
        } catch (err) {
            return { success: false, message: err?.message || err || "Thêm vào giỏ thất bại" };
        }
    };

    // Debounced function giữ ổn định (không tạo lại khi re-render)
    const debouncedAddToCart = useMemo(
        () => debounce((...args) => addToCartLogic.current(...args), 500),
        []
    );

    // Wrapper trả về Promise để caller có thể await kết quả
    const handleAddToCart = useCallback(
        (product, variant, quantity) => {
            return addToCartLogic.current(product, variant, quantity);
        },
    []);

    return { 
        cartData, 
        cartStatus,
        cartError,
        addToCart: handleAddToCart,
        addToCartDebounced: debouncedAddToCart, // Version debounced cho trường hợp cần chống spam
    };
};
