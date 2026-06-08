import { useState, useEffect, useRef, useCallback } from "react";

/**
 * Custom hook sử dụng Web Speech API để nhận dạng giọng nói tiếng Việt.
 *
 * @param {object}   options
 * @param {Function} options.onFinalResult  - Callback nhận kết quả cuối (string)
 * @param {number}   [options.silenceMs=4000] - Timeout tự dừng nếu không nhận được âm (ms)
 *
 * @returns {{
 *   isListening: boolean,
 *   isSupported: boolean,
 *   transcript: string,
 *   error: string | null,
 *   startListening: Function,
 *   stopListening: Function,
 * }}
 */
const useVoiceSearch = ({ onFinalResult, silenceMs = 4000 } = {}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState(null);

  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);

  // Kiểm tra trình duyệt có hỗ trợ không
  const isSupported =
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  // ── Khởi tạo SpeechRecognition instance ──────────────────────────────────
  const buildRecognition = useCallback(() => {
    if (!isSupported) return null;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = "vi-VN";
    recognition.continuous = false;       // Tự dừng sau câu đầu tiên
    recognition.interimResults = true;    // Nhận kết quả tức thời
    recognition.maxAlternatives = 1;

    // ── Xử lý kết quả ────────────────────────────────────────────────────
    recognition.onresult = (event) => {
      // Reset silence timer mỗi khi nhận được audio
      clearTimeout(silenceTimerRef.current);

      let interimText = "";
      let finalText = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalText += result[0].transcript;
        } else {
          interimText += result[0].transcript;
        }
      }

      // Cập nhật transcript interim real-time
      setTranscript(finalText || interimText);

      // Khi có kết quả final → gọi callback
      if (finalText.trim()) {
        onFinalResult?.(finalText.trim());
        stopListening();
      }
    };

    recognition.onerror = (event) => {
      clearTimeout(silenceTimerRef.current);
      setIsListening(false);
      setTranscript("");

      switch (event.error) {
        case "not-allowed":
        case "service-not-allowed":
          setError("permission-denied");
          break;
        case "no-speech":
          setError("no-speech");
          break;
        case "network":
          setError("network");
          break;
        default:
          setError(event.error || "unknown");
      }
    };

    recognition.onend = () => {
      clearTimeout(silenceTimerRef.current);
      setIsListening(false);
    };

    return recognition;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSupported, onFinalResult]);

  // ── stopListening ─────────────────────────────────────────────────────────
  const stopListening = useCallback(() => {
    clearTimeout(silenceTimerRef.current);
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  // ── startListening ────────────────────────────────────────────────────────
  const startListening = useCallback(() => {
    if (!isSupported) {
      setError("not-supported");
      return;
    }

    // Dừng instance cũ nếu đang chạy
    stopListening();
    setError(null);
    setTranscript("");

    const recognition = buildRecognition();
    if (!recognition) return;

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);

    // Timeout tự động dừng nếu im lặng quá lâu
    silenceTimerRef.current = setTimeout(() => {
      stopListening();
      setError("no-speech");
    }, silenceMs);
  }, [isSupported, buildRecognition, stopListening, silenceMs]);

  // ── Cleanup khi unmount ───────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      clearTimeout(silenceTimerRef.current);
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  return {
    isListening,
    isSupported,
    transcript,
    error,
    startListening,
    stopListening,
  };
};

export default useVoiceSearch;
