import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { fetchPublicProducts } from "../features/products/productSlice";
import { clearImageSearch, clearSemanticSearch, searchByText } from "../features/imageSearch/imageSearchSlice";
import ProductCard from "../features/products/ProductCard";
import Paginations from "../components/share/Paginations";
import GlobalSearchBox from "../components/header/GlobalSearchBox";
import { IoSearchOutline } from "react-icons/io5";
import { MdOutlineSearchOff } from "react-icons/md";
import { HiOutlineCamera, HiOutlineSparkles } from "react-icons/hi2";
import { TbBrain } from "react-icons/tb";

const SearchResult = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { items, loading, pagination } = useSelector((state) => state.products);

  // Image search state
  const {
    results: imageResults,
    aiDescription,
    totalResults: imageTotalResults,
    uploadedImageUrl,
    loading: imageLoading,
    // Semantic search state
    semanticResults,
    semanticTotal,
    semanticLoading,
    semanticError,
  } = useSelector((state) => state.imageSearch);

  const mode = searchParams.get("mode") || "text"; // "text" | "image" | "semantic"
  const keyword = searchParams.get("keyword") || "";
  const pageNumber = parseInt(searchParams.get("pageNumber") || "1", 10);

  // Track semantic mode locally — toggle không đổi URL
  const [semanticMode, setSemanticMode] = useState(false);

  // Text search (keyword thông thường)
  useEffect(() => {
    if (mode === "text" && keyword.trim() && !semanticMode) {
      dispatch(
        fetchPublicProducts({
          keyword: keyword.trim(),
          pageNumber,
          pageSize: 12,
          sortBy: "createdAt",
          sortDir: "desc",
          status: "ACTIVE",
        })
      );
    }
  }, [dispatch, mode, keyword, pageNumber, semanticMode]);

  // Semantic search — tự động trigger khi bật semantic mode và có keyword
  useEffect(() => {
    if (semanticMode && keyword.trim() && mode === "text") {
      dispatch(searchByText({ query: keyword.trim(), topK: 12 }));
    }
  }, [dispatch, semanticMode, keyword, mode]);

  const isImageMode = mode === "image";
  const isTextMode = mode === "text";
  const isLoading = isImageMode ? imageLoading : (semanticMode ? semanticLoading : loading);

  // Sản phẩm hiển thị
  const displayProducts = isImageMode
    ? imageResults.map((item) => item.product)
    : semanticMode
    ? semanticResults.map((item) => item.product)
    : items;

  const similarityMap = isImageMode
    ? Object.fromEntries(
        imageResults.map((item) => [item.product.productId, item.similarityScore])
      )
    : semanticMode
    ? Object.fromEntries(
        semanticResults.map((item) => [item.product.productId, item.similarityScore])
      )
    : {};

  const totalCount = isImageMode
    ? imageTotalResults
    : semanticMode
    ? semanticTotal
    : pagination.totalElements;

  const handleToggleSemantic = () => {
    const next = !semanticMode;
    setSemanticMode(next);
    if (!next) dispatch(clearSemanticSearch());
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero search header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-4 md:px-10 xl:px-30 py-8">
          <div className="max-w-2xl">
            {/* Mode indicator */}
            <div className="flex items-center gap-2 text-(--main-color) mb-2">
              {isImageMode ? (
                <>
                  <HiOutlineCamera size={18} />
                  <span className="text-sm font-medium uppercase tracking-wide">
                    Tìm kiếm bằng hình ảnh
                  </span>
                </>
              ) : semanticMode ? (
                <>
                  <TbBrain size={18} />
                  <span className="text-sm font-medium uppercase tracking-wide">
                    Tìm kiếm thông minh (AI)
                  </span>
                </>
              ) : (
                <>
                  <IoSearchOutline size={18} />
                  <span className="text-sm font-medium uppercase tracking-wide">
                    Kết quả tìm kiếm
                  </span>
                </>
              )}
            </div>

            {/* Title */}
            {isImageMode ? (
              <h1 className="text-2xl md:text-3xl font-bold text-(--title-color) mb-1">
                Sản phẩm tương tự
              </h1>
            ) : keyword ? (
              <h1 className="text-2xl md:text-3xl font-bold text-(--title-color) mb-1">
                "{keyword}"
              </h1>
            ) : (
              <h1 className="text-2xl md:text-3xl font-bold text-(--title-color) mb-1">
                Tìm kiếm sản phẩm
              </h1>
            )}

            {/* Result count */}
            {!isLoading && (
              <p className="text-gray-500 text-sm">
                Tìm thấy{" "}
                <span className="text-(--main-color) font-bold">
                  {totalCount}
                </span>{" "}
                kết quả
              </p>
            )}
          </div>

          {/* AI Description banner (image mode) */}
          {isImageMode && aiDescription && (
            <div className="mt-4 flex gap-3 items-start p-4 bg-gradient-to-r from-(--main-color)/5 to-purple-50 rounded-xl border border-(--main-color)/10">
              {uploadedImageUrl && (
                <div className="flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 border-white shadow-md">
                  <img
                    src={uploadedImageUrl}
                    alt="Ảnh tìm kiếm"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-1">
                  <HiOutlineSparkles
                    size={14}
                    className="text-(--main-color) flex-shrink-0"
                  />
                  <span className="text-xs font-semibold text-(--main-color) uppercase tracking-wide">
                    AI nhận dạng
                  </span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {aiDescription.length > 200
                    ? aiDescription.substring(0, 200) + "..."
                    : aiDescription}
                </p>
              </div>
            </div>
          )}

          {/* Search box (text mode) */}
          {isTextMode && (
            <div className="mt-5 space-y-3">
              <div className="max-w-xl">
                <GlobalSearchBox initialValue={keyword} />
              </div>

              {/* Toggle Semantic Search */}
              {keyword && (
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleToggleSemantic}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border transition-all ${
                      semanticMode
                        ? "bg-(--main-color) text-white border-(--main-color) shadow-md"
                        : "bg-white text-gray-600 border-gray-300 hover:border-(--main-color) hover:text-(--main-color)"
                    }`}
                  >
                    <TbBrain size={16} />
                    {semanticMode ? "✓ Tìm thông minh (AI)" : "Tìm thông minh (AI)"}
                  </button>
                  {semanticMode && (
                    <span className="text-xs text-gray-400 italic">
                      Tìm theo nghĩa, không cần khớp từ khóa chính xác
                    </span>
                  )}
                </div>
              )}

              {/* Semantic error */}
              {semanticMode && semanticError && (
                <p className="text-sm text-red-500 bg-red-50 rounded-lg px-4 py-2">
                  ⚠️ {semanticError}
                </p>
              )}
            </div>
          )}

          {/* Nút quay lại tìm text (image mode) */}
          {isImageMode && (
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => {
                  dispatch(clearImageSearch());
                  setSearchParams({});
                }}
                className="px-4 py-2 rounded-full border border-gray-300 text-sm text-gray-600 hover:border-(--main-color) hover:text-(--main-color) transition-colors"
              >
                ← Quay lại tìm kiếm
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Content area */}
      <div className="px-4 md:px-10 xl:px-30 py-10">
        {/* Skeleton loading */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl overflow-hidden shadow-sm animate-pulse"
              >
                <div className="bg-gray-200 h-56 w-full" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                  <div className="h-3 bg-gray-100 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No keyword entered (text mode) */}
        {!isLoading && isTextMode && !keyword && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <IoSearchOutline size={64} className="text-gray-300 mb-4" />
            <h2 className="text-xl font-semibold text-gray-500 mb-2">
              Nhập từ khoá để tìm kiếm
            </h2>
            <p className="text-gray-400 text-sm">
              Sử dụng thanh tìm kiếm phía trên để bắt đầu
            </p>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && displayProducts.length === 0 && (isImageMode || keyword) && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <MdOutlineSearchOff size={72} className="text-gray-300 mb-4" />
            <h2 className="text-xl font-semibold text-(--title-color) mb-2">
              Không tìm thấy kết quả
            </h2>
            <p className="text-gray-500 text-sm mb-6">
              {isImageMode
                ? "Không có sản phẩm nào phù hợp với ảnh bạn đã tải lên."
                : semanticMode
                ? <>Không tìm thấy sản phẩm phù hợp với "<span className="font-semibold">{keyword}</span>" theo AI.</>
                : <>Không có sản phẩm nào khớp với &nbsp;
                    <span className="font-semibold">"{keyword}"</span>.<br />
                    Thử tìm với từ khoá khác nhé.</>
              }
            </p>
            <button
              onClick={() => {
                dispatch(clearImageSearch());
                dispatch(clearSemanticSearch());
                setSearchParams({});
              }}
              className="px-6 py-2.5 bg-(--main-color) text-white rounded-full text-sm font-semibold hover:bg-(--main-color)/90 transition-colors"
            >
              Xem tất cả sản phẩm
            </button>
          </div>
        )}

        {/* Product grid */}
        {!isLoading && displayProducts.length > 0 && (
          <>
            {/* Active filter badge */}
            <div className="flex items-center gap-2 mb-6 flex-wrap">
              <span className="text-sm text-gray-500">Lọc hiện tại:</span>
              {isImageMode ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 text-purple-600 rounded-full text-sm font-medium">
                  <HiOutlineCamera size={13} />
                  Tìm bằng hình ảnh
                </span>
              ) : semanticMode ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-(--main-color)/10 text-(--main-color) rounded-full text-sm font-medium">
                  <TbBrain size={13} />
                  AI: {keyword}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-(--main-color)/10 text-(--main-color) rounded-full text-sm font-medium">
                  <IoSearchOutline size={13} />
                  {keyword}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
              {displayProducts.map((product) => (
                <div key={product.productId} className="relative">
                  <ProductCard product={product} />
                  {/* Similarity badge (image mode hoặc semantic mode) */}
                  {(isImageMode || semanticMode) && similarityMap[product.productId] != null && (
                    <div
                      className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full text-xs font-bold text-white shadow-md"
                      style={{
                        background:
                          similarityMap[product.productId] >= 0.8
                            ? "linear-gradient(135deg, #10b981, #059669)"
                            : similarityMap[product.productId] >= 0.6
                            ? "linear-gradient(135deg, #f59e0b, #d97706)"
                            : "linear-gradient(135deg, #6b7280, #4b5563)",
                      }}
                    >
                      {Math.round(similarityMap[product.productId] * 100)}% phù hợp
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Pagination (text mode only, không có pagination cho semantic/image) */}
            {isTextMode && !semanticMode && (
              <div className="mt-10">
                <Paginations pagination={pagination} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SearchResult;
