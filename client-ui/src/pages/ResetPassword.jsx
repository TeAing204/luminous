import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import InputField from "../components/form/InputField";
import PageTitle from "../components/section/PageTitle";
import { Alert, Button, CircularProgress } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { resetPassword, forgotPassword, clearError } from "../features/auth/authSlice";
import { MdVpnKey, MdRefresh } from "react-icons/md";

const ResetPassword = () => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, resetEmail } = useSelector((state) => state.auth);
  
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [successMsg, setSuccessMsg] = useState("");
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef([]);

  const newPassword = watch("newPassword");

  // Nếu không có email → redirect
  useEffect(() => {
    if (!resetEmail) {
      navigate("/forgot-password", { replace: true });
    }
  }, [resetEmail, navigate]);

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

  const handleOtpChange = (index, value) => {
    if (value && !/^\d$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").trim();
    if (/^\d{6}$/.test(pasteData)) {
      setOtp(pasteData.split(""));
      inputRefs.current[5]?.focus();
    }
  };

  const onSubmit = async (data) => {
    const code = otp.join("");
    if (code.length !== 6) return;

    const result = await dispatch(resetPassword({
      email: resetEmail,
      code,
      newPassword: data.newPassword,
    }));

    if (resetPassword.fulfilled.match(result)) {
      setSuccessMsg("Đặt lại mật khẩu thành công! Đang chuyển đến trang đăng nhập...");
      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 2000);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    dispatch(clearError());
    setSuccessMsg("");

    const result = await dispatch(forgotPassword({ email: resetEmail }));
    if (forgotPassword.fulfilled.match(result)) {
      setSuccessMsg("Mã OTP mới đã được gửi tới email của bạn!");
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
        <PageTitle lable2="Đặt lại mật khẩu" />
      </div>
      <div className="w-full max-w-[500px] mx-auto shadow-xl rounded-xl overflow-hidden my-10 md:my-12">
        <p className="w-full bg-(--main-color) h-2"></p>
        <div className="p-10 px-4 md:px-10">
          {/* Icon + Header */}
          <div className="flex flex-col items-center font-roboto gap-3 mb-8">
            <div className="w-16 h-16 rounded-full bg-(--main-color)/10 flex items-center justify-center">
              <MdVpnKey className="text-3xl text-(--main-color)" />
            </div>
            <h1 className="text-2xl font-semibold text-(--main-color)">
              Đặt lại mật khẩu
            </h1>
            <p className="text-gray-500 text-center text-sm">
              Nhập mã OTP đã gửi tới <span className="font-semibold text-(--main-color)">{resetEmail}</span> và mật khẩu mới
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

          <form onSubmit={handleSubmit(onSubmit)}>
            {/* OTP Input */}
            <p className="text-sm font-semibold text-gray-600 mb-2">Mã OTP</p>
            <div className="flex justify-center gap-2 md:gap-3 mb-6">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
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

            {/* Resend OTP */}
            <div className="flex justify-center mb-6">
              {canResend ? (
                <button
                  type="button"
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

            {/* New Password Fields */}
            <div className="flex flex-col gap-4 mb-6">
              <InputField
                register={register}
                errors={errors}
                id="newPassword"
                type="password"
                label="Mật khẩu mới"
                required
                placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
                min={6}
              />
              <InputField
                register={register}
                errors={errors}
                id="confirmPassword"
                type="password"
                label="Xác nhận mật khẩu mới"
                required
                placeholder="Nhập lại mật khẩu mới"
                min={6}
                validate={(value) => value === newPassword || "Mật khẩu xác nhận không khớp"}
              />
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
              }}
            >
              {loading ? (
                <CircularProgress size={24} sx={{ color: "white" }} />
              ) : (
                "Đặt lại mật khẩu"
              )}
            </Button>
          </form>

          <div className="flex items-center justify-center gap-4 mt-6">
            <Link to="/login" className="text-sm text-(--main-color) font-semibold hover:underline">
              ← Quay lại đăng nhập
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
