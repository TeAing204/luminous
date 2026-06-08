import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchBestSellers } from "../products/productSlice";
import ProductCard from "../products/ProductCard";
import { CircularProgress } from "@mui/material";

const BestSeller = () => {
  const dispatch = useDispatch();
  const { bestSellers, bestSellersLoading } = useSelector(state => state.products);

  useEffect(() => {
    dispatch(fetchBestSellers(4));
  }, [dispatch]);

  return (
    <div className="w-full py-10 md:py-14">
      <div className="text-center space-y-4 text-(--title-color)">
        <h1 className="text-2xl md:text-4xl font-semibold">Bán chạy nhất</h1>
        <h3 className="text-gray-500">Những sản phẩm được yêu thích và mua nhiều nhất tại cửa hàng</h3>
      </div>

      {bestSellersLoading ? (
        <div className="flex justify-center py-16">
          <CircularProgress sx={{ color: 'var(--main-color)' }} />
        </div>
      ) : bestSellers.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-16">
          {bestSellers.map(product => (
            <div key={product.productId}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center text-gray-400 py-16">
          Chưa có dữ liệu sản phẩm bán chạy
        </div>
      )}
    </div>
  )
}

export default BestSeller