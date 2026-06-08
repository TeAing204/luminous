import { useState, useRef, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { BiX } from "react-icons/bi";
import { HiOutlineCamera } from "react-icons/hi2";
import { IoCloudUploadOutline, IoSearchOutline } from "react-icons/io5";
import { searchByImage, setUploadedImage } from "../../features/imageSearch/imageSearchSlice";

const ImageSearchModal = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.imageSearch);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
  const overlayRef = useRef(null);

  // Đóng khi click overlay
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (overlayRef.current && e.target === overlayRef.current) {
        onClose?.();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen, onClose]);

  // Lock body scroll khi modal mở
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  // Cleanup preview URL
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileSelect = useCallback((file) => {
    if (!file) return;
    // Validate
    if (!file.type.startsWith("image/")) {
      alert("Vui lòng chọn file ảnh (JPG, PNG, WebP...)");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert("File quá lớn! Tối đa 10MB.");
      return;
    }

    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  }, []);

  const handleInputChange = (e) => {
    handleFileSelect(e.target.files?.[0]);
  };

  // Drag & Drop
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files?.[0]);
  };

  // Tìm kiếm
  const handleSearch = async () => {
    if (!selectedFile || loading) return;

    dispatch(setUploadedImage(previewUrl));

    const result = await dispatch(searchByImage({ imageFile: selectedFile }));

    if (!result.error) {
      onClose?.();
      navigate("/search-result?mode=image");
    }
  };

  // Reset khi đóng
  const handleClose = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setIsDragging(false);
    onClose?.();
  };

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(3px)" }}
    >
      <div
        className="relative bg-white rounded-3xl shadow-2xl w-[90vw] max-w-md overflow-hidden"
        style={{ animation: "imgSearchModalIn 0.25s cubic-bezier(0.34,1.56,0.64,1)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-2">
          <div className="flex items-center gap-2 text-(--main-color)">
            <HiOutlineCamera size={22} />
            <h2 className="text-lg font-bold">Tìm bằng hình ảnh</h2>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1"
          >
            <BiX size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 pb-6">
          {/* Upload area */}
          {!previewUrl ? (
            <div
              className={`mt-3 border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-200 cursor-pointer ${
                isDragging
                  ? "border-(--main-color) bg-(--main-color)/5"
                  : "border-gray-300 hover:border-(--main-color)/50 hover:bg-gray-50"
              }`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="flex flex-col items-center gap-3">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ background: "var(--main-color)", opacity: 0.1 }}
                >
                  <IoCloudUploadOutline
                    size={32}
                    className="text-(--main-color)"
                    style={{ opacity: 1 }}
                  />
                </div>
                <div className="relative w-16 h-16 -mt-19 flex items-center justify-center">
                  <IoCloudUploadOutline size={32} className="text-(--main-color)" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-(--title-color)">
                    Kéo thả ảnh vào đây
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    hoặc nhấn để chọn file (JPG, PNG, WebP — tối đa 10MB)
                  </p>
                </div>

                {/* Nút chụp ảnh (mobile) */}
                <div className="flex items-center gap-2 mt-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const input = document.createElement("input");
                      input.type = "file";
                      input.accept = "image/*";
                      input.capture = "environment";
                      input.onchange = (ev) => handleFileSelect(ev.target.files?.[0]);
                      input.click();
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-(--main-color)/10 text-(--main-color) text-xs font-medium hover:bg-(--main-color)/20 transition-colors"
                  >
                    <HiOutlineCamera size={15} />
                    Chụp ảnh
                  </button>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleInputChange}
                className="hidden"
              />
            </div>
          ) : (
            /* Preview */
            <div className="mt-3">
              <div className="relative rounded-2xl overflow-hidden border border-gray-200 bg-gray-50">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="w-full max-h-64 object-contain"
                />
                {/* Nút đổi ảnh */}
                <button
                  onClick={() => {
                    setSelectedFile(null);
                    setPreviewUrl(null);
                  }}
                  className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 text-xs font-medium text-gray-600 hover:text-red-500 hover:bg-white transition-all shadow-sm"
                >
                  Đổi ảnh
                </button>
              </div>

              {/* Loading state */}
              {loading && (
                <div className="mt-4 flex flex-col items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 border-2 border-(--main-color) border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm font-medium text-(--title-color)">
                      AI đang phân tích ảnh...
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        background: "var(--main-color)",
                        animation: "imgSearchProgress 2.5s ease-in-out infinite",
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Search button */}
              {!loading && (
                <button
                  onClick={handleSearch}
                  className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white font-semibold text-sm transition-all duration-200 hover:shadow-lg hover:brightness-110 active:scale-[0.98]"
                  style={{ background: "var(--main-color)" }}
                >
                  <IoSearchOutline size={18} />
                  Tìm sản phẩm tương tự
                </button>
              )}
            </div>
          )}

          {/* Nút huỷ */}
          <button
            onClick={handleClose}
            disabled={loading}
            className="mt-3 w-full py-2.5 rounded-xl border border-gray-300 text-sm text-gray-600 hover:border-(--main-color) hover:text-(--main-color) transition-all duration-200 disabled:opacity-50"
          >
            Huỷ
          </button>
        </div>
      </div>

      {/* Keyframes */}
      <style>{`
        @keyframes imgSearchModalIn {
          from { opacity: 0; transform: scale(0.85) translateY(20px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes imgSearchProgress {
          0%   { width: 0%; }
          50%  { width: 80%; }
          100% { width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default ImageSearchModal;
