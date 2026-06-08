import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { MdMail, MdRefresh } from 'react-icons/md';
import { verifyOtp, resendOtp, clearError } from '../store/slices/authSlice';
import toast from 'react-hot-toast';

export default function VerifyOtp() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error, verificationEmail } = useSelector((state) => state.auth);

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef([]);

  // Nếu không có email → redirect
  useEffect(() => {
    if (!verificationEmail) {
      navigate('/register', { replace: true });
    }
  }, [verificationEmail, navigate]);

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

  const handleChange = (index, value) => {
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
    const code = otp.join('');
    if (code.length !== 6) return;

    const result = await dispatch(verifyOtp({ email: verificationEmail, code }));
    if (verifyOtp.fulfilled.match(result)) {
      toast.success('Xác minh tài khoản thành công!');
      setTimeout(() => navigate('/login', { replace: true }), 1500);
    } else {
      toast.error(result.payload || 'Xác minh thất bại');
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    dispatch(clearError());
    const result = await dispatch(resendOtp({ email: verificationEmail }));
    if (resendOtp.fulfilled.match(result)) {
      toast.success('Mã xác minh mới đã được gửi!');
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
        <div className="w-full max-w-md bg-surface-container/70 backdrop-blur-2xl border border-outline-variant rounded-3xl shadow-2xl p-8 md:p-12 relative z-10">
          
          {/* Icon + Header */}
          <div className="text-center mb-10">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center border border-primary/20">
              <MdMail className="text-3xl text-primary" />
            </div>
            <h1 className="text-3xl font-headline font-black tracking-tight text-on-surface mb-3">Verify Email</h1>
            <p className="text-on-surface-variant font-medium text-sm">
              We sent a 6-digit code to
            </p>
            <p className="text-primary font-bold text-sm mt-1">{verificationEmail}</p>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-error/10 border border-error/20 rounded-xl px-4 py-3 text-error text-sm font-bold mb-6">
              {error}
            </div>
          )}

          {/* OTP Input */}
          <form onSubmit={handleSubmit}>
            <div className="flex justify-center gap-2 md:gap-3 mb-8">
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
                  className={`w-12 h-14 md:w-14 md:h-16 text-center text-2xl font-black border-2 rounded-xl outline-none transition-all duration-300 bg-surface-container-low
                    ${digit 
                      ? 'border-primary/60 text-primary shadow-[0_0_15px_rgba(255,135,188,0.2)]' 
                      : 'border-outline-variant text-on-surface'
                    }
                    focus:border-primary focus:ring-2 focus:ring-primary/30 focus:shadow-[0_0_20px_rgba(255,135,188,0.3)]`}
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={loading || otpCode.length !== 6}
              className="w-full py-4 rounded-xl bg-gradient-to-br from-primary to-secondary text-on-primary-fixed font-black tracking-wide uppercase text-sm shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all hover:scale-[1.02] active:scale-[0.98] border border-primary/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Đang xác minh...' : 'Verify Account'}
            </button>
          </form>

          {/* Resend */}
          <div className="flex flex-col items-center gap-2 mt-8">
            <p className="text-sm text-on-surface-variant font-medium">Didn't receive the code?</p>
            {canResend ? (
              <button
                onClick={handleResend}
                disabled={loading}
                className="flex items-center gap-1.5 text-primary font-bold text-sm hover:underline underline-offset-4 transition-all cursor-pointer"
              >
                <MdRefresh className="text-lg" />
                Resend Code
              </button>
            ) : (
              <p className="text-sm text-on-surface-variant">
                Resend in <span className="font-bold text-primary">{countdown}s</span>
              </p>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}
