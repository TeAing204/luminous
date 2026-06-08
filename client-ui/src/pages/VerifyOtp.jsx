import { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Alert, Button, CircularProgress } from "@mui/material";
import { verifyOtp, resendOtp, clearError } from "../features/auth/authSlice";
import PageTitle from "../components/section/PageTitle";
import { MdEmail, MdRefresh } from "react-icons/md";

const VerifyOtp = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, verificationEmail } = useSelector((state) => state.auth);
  
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [successMsg, setSuccessMsg] = useState("");
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef([]);

  // Nếu không có email → redirect về đăng ký
  useEffect(() => {
    if (!verificationEmail) {
      navigate("/register", { replace: true });
    }
  }, [verificationEmail, navigate]);

  // Clear error khi mount
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Countdown timer
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  const handleChange = (index, value) => {
    // Chỉ cho phép số
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto focus sang ô tiếp theo
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Xoá → quay lại ô trước
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").trim();
    if (/^\d{6}$/.test(pasteData)) {
      const newOtp = pasteData.split("");
      setOtp(newOtp);
      inputRefs.current[5]?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length !== 6) return;

    const result = await dispatch(verifyOtp({ email: verificationEmail, code }));
    if (verifyOtp.fulfilled.match(result)) {
      setSuccessMsg("Xác minh tài khoản thành công! Đang chuyển đến trang đăng nhập...");
      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 2000);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    dispatch(clearError());
    setSuccessMsg("");
    
    const result = await dispatch(resendOtp({ email: verificationEmail }));
    if (resendOtp.fulfilled.match(result)) {
      setSuccessMsg("Mã xác minh mới đã được gửi tới email của bạn!");
      setCountdown(60);
      setCanResend(false);
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    }
  };

  const otpCode = otp.join("");

  return (
    <div>
      <div className="px-2 md:px-10 xl:px-30 bg-(--main-color)/5">
        <PageTitle lable2="Xác minh tài khoản" />
      </div>
      <div className="w-full max-w-[500px] mx-auto shadow-xl rounded-xl overflow-hidden my-10 md:my-12">
        <p className="w-full bg-(--main-color) h-2"></p>
        <div className="p-10 px-4 md:px-10">
          {/* Icon + Header */}
          <div className="flex flex-col items-center font-roboto gap-3 mb-8">
            <div className="w-16 h-16 rounded-full bg-(--main-color)/10 flex items-center justify-center">
              <MdEmail className="text-3xl text-(--main-color)" />
            </div>
            <h1 className="text-2xl font-semibold text-(--main-color)">
              Xác minh Email
            </h1>
            <p className="text-gray-500 text-center text-sm">
              Chúng tôi đã gửi mã xác minh 6 số tới
            </p>
            <p className="font-semibold text-(--main-color) text-sm">
              {verificationEmail}
            </p>
          </div>

          {/* Error / Success Messages */}
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => dispatch(clearError())}>
              {error}
            </Alert>
          )}
          {successMsg && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {successMsg}
            </Alert>
          )}

          {/* OTP Input */}
          <form onSubmit={handleSubmit}>
            <div className="flex justify-center gap-2 md:gap-3 mb-6">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={index === 0 ? handlePaste : undefined}
                  className={`w-12 h-14 md:w-14 md:h-16 text-center text-2xl font-bold border-2 rounded-lg outline-none transition-all duration-300
                    ${digit 
                      ? "border-(--main-color) bg-(--main-color)/5 text-(--main-color)" 
                      : "border-gray-200 text-gray-700"
                    }
                    focus:border-(--main-color) focus:ring-2 focus:ring-(--main-color)/20 focus:bg-(--main-color)/5`}
                />
              ))}
            </div>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading || otpCode.length !== 6}
              sx={{ 
                bgcolor: "var(--main-color)", 
                "&:hover": { bgcolor: "var(--main-color)", opacity: 0.9 },
                py: 1.5,
                fontWeight: 600,
                fontSize: "1rem",
              }}
            >
              {loading ? (
                <CircularProgress size={24} sx={{ color: "white" }} />
              ) : (
                "Xác nhận"
              )}
            </Button>
          </form>

          {/* Resend OTP */}
          <div className="flex flex-col items-center gap-2 mt-6">
            <p className="text-sm text-gray-500">Không nhận được mã?</p>
            {canResend ? (
              <button
                onClick={handleResend}
                disabled={loading}
                className="flex items-center gap-1 text-(--main-color) font-semibold text-sm hover:underline transition-all cursor-pointer"
              >
                <MdRefresh className="text-lg" />
                Gửi lại mã
              </button>
            ) : (
              <p className="text-sm text-gray-400">
                Gửi lại sau <span className="font-semibold text-(--main-color)">{countdown}s</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtp;
