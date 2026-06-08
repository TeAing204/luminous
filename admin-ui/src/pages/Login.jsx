import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { MdMail, MdLock, MdVisibility, MdVisibilityOff } from 'react-icons/md';
import { login, logout, googleLogin, clearError, setVerificationEmail } from '../store/slices/authSlice';
import { GoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';

export default function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    dispatch(clearError());

    const result = await dispatch(login({ email, password, rememberMe }));

    if (login.fulfilled.match(result)) {
      if (result.payload.role === 'ROLE_CUSTOMER' || result.payload.role === 'CUSTOMER') {
        dispatch(logout()); // Hủy phiên lập tức
        toast.error('Tài khoản Khách hàng không được dùng ở trang Quản trị!', { duration: 1000 });
      } else {
        toast.success(`Chào mừng ${result.payload.name}!`, { duration: 1000 });
        navigate('/');
      }
    } else if (result.payload && result.payload.includes('chưa được xác minh')) {
      dispatch(setVerificationEmail(email));
      navigate('/verify-otp');
    } else {
      toast.error(result.payload || 'Đăng nhập thất bại', { duration: 1000 });
    }
  };

  // Google Login
  const handleGoogleCredential = async (credentialResponse) => {
    dispatch(clearError());
    const result = await dispatch(googleLogin({ credential: credentialResponse.credential }));
    if (googleLogin.fulfilled.match(result)) {
      if (result.payload.role === 'ROLE_CUSTOMER' || result.payload.role === 'CUSTOMER') {
        dispatch(logout());
        toast.error('Tài khoản Khách hàng không được dùng ở trang Quản trị!', { duration: 1000 });
      } else {
        toast.success(`Chào mừng ${result.payload.name}!`, { duration: 1000 });
        navigate('/');
      }
    } else {
      toast.error(result.payload || 'Đăng nhập Google thất bại', { duration: 1000 });
    }
  };

  return (
    <div className="bg-surface text-on-surface font-body selection:bg-primary/30 min-h-screen flex flex-col">
      {/* Top Navigation Bar */}
      <header className="fixed top-0 w-full z-50 flex justify-between items-center px-8 py-6 bg-transparent">
        <Link to="/" className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary font-headline tracking-tight">
          Luminous Prism
        </Link>
        <nav className="hidden md:flex items-center gap-8 font-medium text-sm tracking-wide">
          <a className="text-on-surface-variant hover:text-on-surface transition-colors" href="#">Support</a>
          <a className="text-on-surface-variant hover:text-on-surface transition-colors" href="#">Documentation</a>
          <Link to="/register" className="bg-surface-container-highest text-primary px-6 py-2.5 rounded-xl font-semibold hover:scale-95 active:duration-150 transition-all border border-primary/20 hover:bg-surface-bright">
            Sign Up
          </Link>
        </nav>
      </header>

      <main className="flex-grow flex flex-col md:flex-row h-screen pt-0 overflow-hidden">
        {/* Left Side: Branding/Illustration */}
        <section className="hidden md:flex md:w-1/2 relative flex-col justify-center items-center p-12 overflow-hidden bg-surface-container-low">
          {/* Decorative Glows */}
          <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[100px] pointer-events-none"></div>
          
          <div className="relative z-10 w-full max-w-lg">
            <div className="aspect-square rounded-[2rem] overflow-hidden mb-12 shadow-2xl relative border border-outline-variant">
              <img className="w-full h-full object-cover" src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=800&auto=format&fit=crop" alt="Premium cosmetics" />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest/80 to-transparent"></div>
            </div>
            <h1 className="text-4xl lg:text-5xl font-black font-headline text-on-surface mb-6 leading-tight tracking-tight">
              The Art of <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Digital Curating</span>
            </h1>
            <p className="text-on-surface-variant text-lg max-w-md leading-relaxed font-medium">
              Experience a workspace where executive precision meets cinematic aesthetics. Your brand, elevated through atmospheric depth.
            </p>
          </div>
        </section>

        {/* Right Side: Login Form */}
        <section className="w-full md:w-1/2 flex flex-col justify-center items-center p-6 md:p-12 lg:p-24 pt-28 md:pt-28 bg-surface z-10 relative overflow-y-auto">
          <div className="w-full max-w-md space-y-8 my-auto">
            
            <header className="space-y-3 text-center md:text-left">
              <h2 className="text-3xl font-black text-on-surface tracking-tight">Welcome Back</h2>
              <p className="text-on-surface-variant font-medium">Please enter your credentials to access your dashboard.</p>
            </header>

            {/* Social Login Cluster */}
            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={handleGoogleCredential}
                onError={() => toast.error('Đăng nhập Google thất bại')}
                size="large"
                width="400"
                text="signin_with"
                shape="rectangular"
                theme="outline"
                logo_alignment="center"
              />
            </div>

            <div className="relative flex items-center gap-4">
              <div className="flex-grow h-px bg-white/5"></div>
              <span className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant px-2">Or continue with</span>
              <div className="flex-grow h-px bg-white/5"></div>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase tracking-widest text-on-surface ml-1" htmlFor="email">Email Address</label>
                <div className="relative group">
                  <MdMail className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={20} />
                  <input 
                    className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant rounded-xl py-4 pl-12 pr-4 text-sm font-medium text-on-surface placeholder:text-outline-variant focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all outline-none" 
                    id="email" 
                    placeholder="executive@luminous.com" 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-[11px] font-black uppercase tracking-widest text-on-surface" htmlFor="password">Password</label>
                  <Link className="text-xs text-primary hover:text-secondary hover:underline underline-offset-4 transition-colors font-bold" to="/forgot-password">Forgot password?</Link>
                </div>
                <div className="relative group">
                  <MdLock className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={20} />
                  <input 
                    className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant rounded-xl py-4 pl-12 pr-12 text-sm font-medium text-on-surface placeholder:text-outline-variant focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all outline-none" 
                    id="password" 
                    placeholder="••••••••" 
                    type={showPassword ? 'text' : 'password'} 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required 
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface transition-colors" 
                  >
                    {showPassword ? <MdVisibilityOff size={20} /> : <MdVisibility size={20} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 ml-1">
                <input 
                  className="w-4 h-4 rounded border-outline-variant bg-surface-container-highest checked:bg-primary checked:border-primary focus:ring-primary focus:ring-offset-surface cursor-pointer" 
                  id="remember" 
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <label className="text-[11px] font-bold text-on-surface-variant cursor-pointer select-none" htmlFor="remember">
                  Ghi nhớ đăng nhập trong 7 ngày
                </label>
              </div>

              {error && (
                <div className="bg-error/10 border border-error/20 rounded-xl px-4 py-3 text-error text-sm font-bold">
                  {error}
                </div>
              )}

              <button 
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-br from-primary to-secondary text-on-primary-fixed py-4 rounded-xl font-black text-sm uppercase tracking-wider hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-primary/20 border border-primary/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Đang đăng nhập...' : 'Login to Workspace'}
              </button>
            </form>

            <footer className="text-center pt-2">
              <p className="text-on-surface-variant text-sm font-medium">
                Don't have an account? 
                <Link to="/register" className="text-primary font-bold ml-2 hover:underline underline-offset-4 transition-all">Request access</Link>
              </p>
            </footer>

          </div>
        </section>
      </main>
    </div>
  );
}
