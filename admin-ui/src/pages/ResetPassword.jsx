import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { MdVpnKey, MdVisibility, MdVisibilityOff, MdRefresh } from 'react-icons/md';
import { resetPassword, forgotPassword, clearError } from '../store/slices/authSlice';
import toast from 'react-hot-toast';

export default function ResetPassword() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error, resetEmail } = useSelector((state) => state.auth);

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef([]);

  // Nếu không có email → redirect
  useEffect(() => {
    if (!resetEmail) {
      navigate('/forgot-password', { replace: true });
    }
  }, [resetEmail, navigate]);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Countdown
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
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim();
    if (/^\d{6}$/.test(pasteData)) {
      setOtp(pasteData.split(''));
      inputRefs.current[5]?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());
    const code = otp.join('');

    if (code.length !== 6) {
      toast.error('Vui lòng nhập đủ mã OTP 6 số');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp');
      return;
    }

    const result = await dispatch(resetPassword({ email: resetEmail, code, newPassword }));
    if (resetPassword.fulfilled.match(result)) {
      toast.success('Đặt lại mật khẩu thành công!');
      setTimeout(() => navigate('/login', { replace: true }), 1500);
    } else {
      toast.error(result.payload || 'Đặt lại mật khẩu thất bại');
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    dispatch(clearError());
    const result = await dispatch(forgotPassword({ email: resetEmail }));
    if (forgotPassword.fulfilled.match(result)) {
      toast.success('Mã OTP mới đã được gửi!');
      setCountdown(60);
      setCanResend(false);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    }
  };

  const otpCode = otp.join('');

  return (
    <div className="bg-surface text-on-surface font-body selection:bg-primary/30 min-h-screen flex flex-col relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-primary/10 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-secondary/10 blur-[120px] rounded-full pointer-events-none"></div>

      {/* Top Navigation */}
      <nav className="fixed top-0 w-full z-50 flex justify-between items-center px-8 py-6 bg-transparent">
        <Link to="/" className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary font-headline tracking-tight">
          Luminous Prism
        </Link>
      </nav>

      <main className="flex-grow flex items-center justify-center px-4 pt-28 pb-20 relative z-10 min-h-screen">
        <div className="w-full max-w-xl bg-surface-container/70 backdrop-blur-2xl border border-outline-variant rounded-3xl shadow-2xl p-8 md:p-12 relative z-10">

          {/* Icon + Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center border border-primary/20">
              <MdVpnKey className="text-3xl text-primary" />
            </div>
            <h1 className="text-3xl font-headline font-black tracking-tight text-on-surface mb-3">Reset Password</h1>
            <p className="text-on-surface-variant font-medium text-sm">
              Enter the OTP sent to <span className="text-primary font-bold">{resetEmail}</span> and your new password.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-error/10 border border-error/20 rounded-xl px-4 py-3 text-error text-sm font-bold mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* OTP Input */}
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1 block mb-3">Verification Code</label>
              <div className="flex justify-center gap-2 md:gap-3">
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
                    className={`w-12 h-14 md:w-14 md:h-16 text-center text-2xl font-black border-2 rounded-xl outline-none transition-all duration-300 bg-surface-container-low
                      ${digit 
                        ? 'border-primary/60 text-primary shadow-[0_0_15px_rgba(255,135,188,0.2)]' 
                        : 'border-outline-variant text-on-surface'
                      }
                      focus:border-primary focus:ring-2 focus:ring-primary/30 focus:shadow-[0_0_20px_rgba(255,135,188,0.3)]`}
                  />
                ))}
              </div>
              {/* Resend */}
              <div className="flex justify-center mt-3">
                {canResend ? (
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={loading}
                    className="flex items-center gap-1.5 text-primary font-bold text-xs hover:underline underline-offset-4 transition-all cursor-pointer"
                  >
                    <MdRefresh className="text-base" />
                    Resend Code
                  </button>
                ) : (
                  <p className="text-xs text-on-surface-variant">
                    Resend in <span className="font-bold text-primary">{countdown}s</span>
                  </p>
                )}
              </div>
            </div>

            {/* Password Fields */}
            <div className="pt-4 border-t border-outline-variant space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">New Password</label>
                <div className="relative">
                  <input
                    className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant focus:border-primary/50 focus:ring-2 focus:ring-primary/30 rounded-xl py-3.5 px-4 pr-12 text-sm font-medium text-on-surface placeholder:text-outline-variant transition-all outline-none"
                    placeholder="••••••••••••"
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors"
                  >
                    {showPassword ? <MdVisibilityOff size={20} /> : <MdVisibility size={20} />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Confirm New Password</label>
                <div className="relative">
                  <input
                    className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant focus:border-primary/50 focus:ring-2 focus:ring-primary/30 rounded-xl py-3.5 px-4 pr-12 text-sm font-medium text-on-surface placeholder:text-outline-variant transition-all outline-none"
                    placeholder="••••••••••••"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors"
                  >
                    {showConfirmPassword ? <MdVisibilityOff size={20} /> : <MdVisibility size={20} />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || otpCode.length !== 6}
              className="w-full py-4 rounded-xl bg-gradient-to-br from-primary to-secondary text-on-primary-fixed font-black tracking-wide uppercase text-sm shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all hover:scale-[1.02] active:scale-[0.98] border border-primary/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Đang xử lý...' : 'Reset Password'}
            </button>
          </form>

          <footer className="text-center pt-6">
            <Link to="/login" className="text-primary font-bold text-sm hover:underline underline-offset-4 transition-all">
              ← Back to Login
            </Link>
          </footer>

        </div>
      </main>
    </div>
  );
}
