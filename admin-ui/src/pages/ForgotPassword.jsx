import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { MdMail, MdLock } from 'react-icons/md';
import { forgotPassword, clearError, setResetEmail } from '../store/slices/authSlice';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());

    if (!email) {
      toast.error('Vui lòng nhập email');
      return;
    }

    const result = await dispatch(forgotPassword({ email }));
    if (forgotPassword.fulfilled.match(result)) {
      dispatch(setResetEmail(email));
      toast.success('Mã OTP đã được gửi tới email của bạn!');
      setTimeout(() => navigate('/reset-password'), 1000);
    } else {
      toast.error(result.payload || 'Yêu cầu thất bại');
    }
  };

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
              <MdLock className="text-3xl text-primary" />
            </div>
            <h1 className="text-3xl font-headline font-black tracking-tight text-on-surface mb-3">Forgot Password?</h1>
            <p className="text-on-surface-variant font-medium text-sm">
              Enter your registered email and we'll send you a verification code to reset your password.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-error/10 border border-error/20 rounded-xl px-4 py-3 text-error text-sm font-bold mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Email Address</label>
              <div className="relative group">
                <MdMail className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={20} />
                <input
                  className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant focus:border-primary/50 focus:ring-2 focus:ring-primary/30 rounded-xl py-4 pl-12 pr-4 text-sm font-medium text-on-surface placeholder:text-outline-variant transition-all outline-none"
                  placeholder="email@luminous.com"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl bg-gradient-to-br from-primary to-secondary text-on-primary-fixed font-black tracking-wide uppercase text-sm shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all hover:scale-[1.02] active:scale-[0.98] border border-primary/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Đang gửi...' : 'Send OTP Code'}
            </button>
          </form>

          <footer className="text-center pt-8">
            <Link to="/login" className="text-primary font-bold text-sm hover:underline underline-offset-4 transition-all">
              ← Back to Login
            </Link>
          </footer>

        </div>
      </main>
    </div>
  );
}
