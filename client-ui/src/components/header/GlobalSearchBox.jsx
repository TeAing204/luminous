import { useState, useEffect, useRef, useCallback } from "react";
import { IoSearch } from "react-icons/io5";
import { BiX } from "react-icons/bi";
import { BsMic, BsMicFill } from "react-icons/bs";
import { HiOutlineCamera } from "react-icons/hi2";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import useVoiceSearch from "../../hooks/useVoiceSearch";
import VoiceListeningModal from "../share/VoiceListeningModal";
import ImageSearchModal from "../share/ImageSearchModal";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

// Debounce hook
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

const GlobalSearchBox = ({ isMobile = false, initialValue = "", onSearch }) => {
  const [keyword, setKeyword] = useState(initialValue);
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [voiceError, setVoiceError] = useState(null); // 'permission-denied' | 'no-speech' | null
  const [isImageSearchOpen, setIsImageSearchOpen] = useState(false);

  const debouncedKeyword = useDebounce(keyword, 350);
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // ── Voice Search ────────────────────────────────────────────────────────
  const handleVoiceFinalResult = useCallback(
    (text) => {
      setKeyword(text);
      setIsOpen(false);
      setActiveIndex(-1);
      if (onSearch) onSearch();
      navigate(`/search-result?keyword=${encodeURIComponent(text)}&pageNumber=1`);
    },
    [navigate, onSearch]
  );

  const {
    isListening,
    isSupported: isSpeechSupported,
    transcript: voiceTranscript,
    error: speechError,
    startListening,
    stopListening,
  } = useVoiceSearch({ onFinalResult: handleVoiceFinalResult });

  // Xử lý lỗi giọng nói
  useEffect(() => {
    if (!speechError) { setVoiceError(null); return; }
    setVoiceError(speechError);
    const t = setTimeout(() => setVoiceError(null), 4000);
    return () => clearTimeout(t);
  }, [speechError]);

  // Fetch suggestions
  useEffect(() => {
    if (!debouncedKeyword.trim()) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    const fetchSuggestions = async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams({
          keyword: debouncedKeyword,
          pageNumber: 0,
          pageSize: 6,
          sortBy: "createdAt",
          sortDir: "desc",
          status: "ACTIVE",
        });
        const res = await axios.get(
          `${API_BASE_URL}/public/products?${params.toString()}`
        );
        const items = res.data?.content || [];
        setSuggestions(items);
        setIsOpen(items.length > 0);
        setActiveIndex(-1);
      } catch {
        setSuggestions([]);
        setIsOpen(false);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSuggestions();
  }, [debouncedKeyword]);

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNavigateSearch = useCallback(
    (kw) => {
      const q = (kw ?? keyword).trim();
      if (!q) return;
      setIsOpen(false);
      setActiveIndex(-1);
      if (onSearch) onSearch();
      navigate(`/search-result?keyword=${encodeURIComponent(q)}&pageNumber=1`);
    },
    [keyword, navigate, onSearch]
  );

  const handleSelectSuggestion = (product) => {
    setKeyword(product.name);
    setIsOpen(false);
    setActiveIndex(-1);
    if (onSearch) onSearch();
    navigate(`/products/${product.productId}`);
  };

  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === "Enter") handleNavigateSearch();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        handleSelectSuggestion(suggestions[activeIndex]);
      } else {
        handleNavigateSearch();
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  const handleClear = () => {
    setKeyword("");
    setSuggestions([]);
    setIsOpen(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);

  return (
    <div
      ref={containerRef}
      className="relative"
      style={{ width: isMobile ? "100%" : undefined }}
    >
      {/* Voice error toast */}
      {voiceError && (
        <div
          className="absolute -top-12 left-0 right-0 z-50 flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 shadow-md"
          style={{ animation: "fadeInDown 0.2s ease" }}
        >
          <BsMic size={13} className="flex-shrink-0" />
          {voiceError === "permission-denied"
            ? "Vui lòng cho phép truy cập microphone."
            : voiceError === "no-speech"
            ? "Không nhận được giọng nói, hãy thử lại."
            : voiceError === "network"
            ? "Lỗi mạng, không thể nhận dạng giọng nói."
            : "Không thể nhận dạng giọng nói, thử lại sau."}
        </div>
      )}

      {/* Input row */}
      <div
        className={`flex items-center border rounded-xl overflow-hidden transition-all duration-300 ${
          isListening
            ? "border-(--main-color) shadow-md shadow-(--main-color)/30"
            : isOpen
            ? "border-(--main-color) shadow-md shadow-(--main-color)/20"
            : "border-gray-300"
        } ${isMobile ? "h-12 w-full" : "h-12 w-[340px]"}`}
      >
        <input
          ref={inputRef}
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => suggestions.length > 0 && setIsOpen(true)}
          placeholder={isListening ? "Đang nghe..." : "Tìm kiếm sản phẩm ..."}
          className="px-4 h-full flex-1 focus:outline-none text-sm bg-white text-(--title-color) placeholder-gray-400"
          readOnly={isListening}
        />

        {/* Clear button */}
        {keyword && !isListening && (
          <button
            onClick={handleClear}
            className="px-1 text-gray-400 hover:text-gray-600 transition-colors"
            tabIndex={-1}
          >
            <BiX size={18} />
          </button>
        )}

        {/* Mic button — chỉ hiện khi trình duyệt hỗ trợ */}
        {isSpeechSupported && (
          <button
            onClick={isListening ? stopListening : startListening}
            className={`px-2.5 h-full flex items-center justify-center transition-colors duration-200 ${
              isListening
                ? "text-(--main-color)"
                : "text-gray-400 hover:text-(--main-color)"
            }`}
            title={isListening ? "Dừng ghi âm" : "Tìm kiếm bằng giọng nói"}
            tabIndex={-1}
            aria-label={isListening ? "Dừng ghi âm" : "Tìm kiếm bằng giọng nói"}
          >
            {isListening ? (
              <span className="relative flex items-center justify-center">
                {/* Vòng pulse nhỏ quanh icon khi đang nghe */}
                <span
                  className="absolute rounded-full"
                  style={{
                    width: 28,
                    height: 28,
                    background: "var(--main-color)",
                    opacity: 0.15,
                    animation: "voicePulseBtn 1.2s ease-in-out infinite",
                  }}
                />
                <BsMicFill size={17} />
              </span>
            ) : (
              <BsMic size={17} />
            )}
          </button>
        )}

        {/* Camera button — tìm kiếm bằng hình ảnh */}
        <button
          onClick={() => setIsImageSearchOpen(true)}
          className="px-2.5 h-full flex items-center justify-center transition-colors duration-200 text-gray-400 hover:text-(--main-color)"
          title="Tìm kiếm bằng hình ảnh"
          tabIndex={-1}
          aria-label="Tìm kiếm bằng hình ảnh"
        >
          <HiOutlineCamera size={18} />
        </button>

        {/* Search button */}
        <button
          onClick={() => handleNavigateSearch()}
          className="bg-(--main-color) h-full px-4 flex items-center justify-center hover:bg-(--main-color)/90 transition-colors duration-200 cursor-pointer"
        >
          {isLoading ? (
            <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <IoSearch className="text-white" size={20} />
          )}
        </button>
      </div>

      {/* Keyframe cho nút mic pulse + toast */}
      <style>{`
        @keyframes voicePulseBtn {
          0%, 100% { transform: scale(0.9); opacity: 0.12; }
          50%       { transform: scale(1.5); opacity: 0.2; }
        }
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Voice Listening Modal */}
      <VoiceListeningModal
        isOpen={isListening}
        transcript={voiceTranscript}
        onCancel={stopListening}
      />

      {/* Image Search Modal */}
      <ImageSearchModal
        isOpen={isImageSearchOpen}
        onClose={() => setIsImageSearchOpen(false)}
      />

      {/* Dropdown suggestions */}
      {isOpen && suggestions.length > 0 && (
        <div
          className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden"
          style={{ minWidth: isMobile ? "100%" : "340px" }}
        >
          <div className="px-3 py-2 text-xs text-gray-400 border-b border-gray-100 font-medium">
            Gợi ý tìm kiếm
          </div>
          <ul className="max-h-[360px] overflow-y-auto">
            {suggestions.map((product, index) => {
              const isActive = index === activeIndex;
              const price = product.salePrice ?? product.price ?? 0;
              // Lấy ảnh chính từ mảng images
              const imgUrl = product.images?.find(img => img.isMain)?.imageUrl
                ?? product.images?.[0]?.imageUrl
                ?? null;
              return (
                <li
                  key={product.productId}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(-1)}
                  onClick={() => handleSelectSuggestion(product)}
                  className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors duration-150 ${
                    isActive ? "bg-(--main-color)/8" : "hover:bg-gray-50"
                  }`}
                >
                  {/* Thumbnail */}
                  <div className="w-11 h-11 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 border border-gray-200">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">
                        N/A
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm font-medium truncate ${
                        isActive ? "text-(--main-color)" : "text-(--title-color)"
                      }`}
                    >
                      {product.name}
                    </p>
                    <p className="text-xs text-(--main-color) font-semibold mt-0.5">
                      {formatPrice(price)}
                    </p>
                  </div>

                  {/* Arrow icon */}
                  <IoSearch
                    size={14}
                    className={`flex-shrink-0 transition-colors ${
                      isActive ? "text-(--main-color)" : "text-gray-300"
                    }`}
                  />
                </li>
              );
            })}
          </ul>

          {/* Footer: Xem tất cả kết quả */}
          <div
            onClick={() => handleNavigateSearch()}
            className="px-3 py-2.5 border-t border-gray-100 flex items-center gap-2 cursor-pointer hover:bg-(--main-color)/5 transition-colors group"
          >
            <IoSearch size={14} className="text-(--main-color)" />
            <span className="text-sm text-(--main-color) font-medium group-hover:underline">
              Xem tất cả kết quả cho &nbsp;
              <span className="font-bold">"{keyword}"</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default GlobalSearchBox;
