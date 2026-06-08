import { useEffect, useRef } from "react";
import { BsMicFill } from "react-icons/bs";
import { BiX } from "react-icons/bi";

/**
 * Modal overlay hiển thị khi đang ghi âm giọng nói.
 *
 * Props:
 *  - isOpen      {boolean}  : có hiển thị không
 *  - transcript  {string}   : text nhận dạng interim (real-time)
 *  - onCancel    {Function} : callback khi user bấm Huỷ
 */
const VoiceListeningModal = ({ isOpen, transcript, onCancel }) => {
  const overlayRef = useRef(null);

  // Đóng khi click ra ngoài modal card
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (overlayRef.current && e.target === overlayRef.current) {
        onCancel?.();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.45)", backdropFilter: "blur(2px)" }}
    >
      <div
        className="relative bg-white rounded-3xl shadow-2xl px-10 py-10 flex flex-col items-center gap-5 min-w-[300px] max-w-[90vw]"
        style={{ animation: "voiceModalIn 0.25s cubic-bezier(0.34,1.56,0.64,1)" }}
      >
        {/* Nút đóng */}
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Đóng"
        >
          <BiX size={22} />
        </button>

        {/* Icon mic + pulse rings */}
        <div className="relative flex items-center justify-center">
          {/* Vòng pulse ngoài */}
          <span
            className="absolute rounded-full"
            style={{
              width: 80,
              height: 80,
              background: "var(--main-color)",
              opacity: 0.12,
              animation: "voicePulse 1.4s ease-in-out infinite",
            }}
          />
          {/* Vòng pulse giữa */}
          <span
            className="absolute rounded-full"
            style={{
              width: 64,
              height: 64,
              background: "var(--main-color)",
              opacity: 0.18,
              animation: "voicePulse 1.4s ease-in-out infinite 0.25s",
            }}
          />
          {/* Icon mic */}
          <span
            className="relative z-10 flex items-center justify-center rounded-full"
            style={{
              width: 52,
              height: 52,
              background: "var(--main-color)",
            }}
          >
            <BsMicFill size={24} color="white" />
          </span>
        </div>

        {/* Sóng âm bars */}
        <div className="flex items-end gap-1.5" style={{ height: 36 }}>
          {[0, 0.15, 0.3, 0.15, 0].map((delay, i) => (
            <span
              key={i}
              className="rounded-full"
              style={{
                display: "block",
                width: 5,
                height: "100%",
                background: "var(--main-color)",
                animation: `voiceBar 0.9s ease-in-out infinite`,
                animationDelay: `${delay}s`,
                transformOrigin: "bottom",
                transform: "scaleY(0.3)",
              }}
            />
          ))}
        </div>

        {/* Trạng thái */}
        <p className="text-sm font-semibold text-(--title-color)">
          Đang nghe...
        </p>

        {/* Transcript interim */}
        <div
          className="min-h-[48px] text-center text-base font-medium text-(--main-color) px-2 transition-all duration-200"
          style={{ minWidth: 220, wordBreak: "break-word" }}
        >
          {transcript ? (
            <span>"{transcript}"</span>
          ) : (
            <span className="text-gray-400 font-normal text-sm">
              Hãy nói tên sản phẩm bạn muốn tìm...
            </span>
          )}
        </div>

        {/* Nút huỷ */}
        <button
          onClick={onCancel}
          className="mt-1 px-6 py-2 rounded-full border border-gray-300 text-sm text-gray-600 hover:border-(--main-color) hover:text-(--main-color) transition-all duration-200"
        >
          Huỷ
        </button>
      </div>

      {/* Keyframes */}
      <style>{`
        @keyframes voiceModalIn {
          from { opacity: 0; transform: scale(0.85); }
          to   { opacity: 1; transform: scale(1); }
        }
        @keyframes voicePulse {
          0%, 100% { transform: scale(0.95); opacity: 0.12; }
          50%       { transform: scale(1.15); opacity: 0.22; }
        }
        @keyframes voiceBar {
          0%, 100% { transform: scaleY(0.25); }
          50%       { transform: scaleY(1); }
        }
      `}</style>
    </div>
  );
};

export default VoiceListeningModal;
