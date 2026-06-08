import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { MdVisibility, MdVisibilityOff } from 'react-icons/md';
import { register, clearError, setVerificationEmail } from '../store/slices/authSlice';
import toast from 'react-hot-toast';

export default function Register() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    dispatch(clearError());

    if (password !== confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp!');
      return;
    }
    if (password.length < 6) {
      toast.error('Mật khẩu phải có ít nhất 6 ký tự!');
      return;
    }

    const result = await dispatch(register({ name, email, password, phone }));

    if (register.fulfilled.match(result)) {
      dispatch(setVerificationEmail(email));
      toast.success('Đăng ký thành công! Vui lòng kiểm tra email để nhập mã xác minh.');
      navigate('/verify-otp');
    } else {
      toast.error(result.payload || 'Đăng ký thất bại');
    }
  };

  return (
    <div className="bg-surface text-on-surface font-body selection:bg-primary/30 min-h-screen flex flex-col relative overflow-hidden">
      
      {/* Top Navigation Bar */}
      <nav className="fixed top-0 w-full z-50 flex justify-between items-center px-8 py-6 bg-transparent">
        <Link to="/" className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary font-headline tracking-tight">
          Luminous Prism
        </Link>
        <div className="hidden md:flex items-center gap-8 font-medium text-sm tracking-wide">
          <a className="text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest transition-colors px-4 py-2 rounded-lg" href="#">Support</a>
          <a className="text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest transition-colors px-4 py-2 rounded-lg" href="#">Documentation</a>
          <Link to="/login" className="bg-gradient-to-br from-primary to-secondary text-on-primary-fixed px-6 py-2.5 rounded-xl font-bold hover:scale-105 active:duration-150 active:scale-95 transition-all shadow-lg shadow-primary/20 border border-primary/30">
            Log In
          </Link>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-grow flex items-center justify-center px-4 pt-28 pb-20 relative z-10 min-h-screen">
        
        {/* Abstract Background Elements */}
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-primary/10 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-secondary/10 blur-[120px] rounded-full pointer-events-none"></div>
        
        {/* Registration Card */}
        <div className="w-full max-w-xl bg-surface-container/70 backdrop-blur-2xl border border-outline-variant rounded-3xl shadow-2xl p-8 md:p-12 relative z-10 transition-all">
          
          {/* Header Section */}
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-headline font-black tracking-tight text-on-surface mb-3">Create Account</h1>
            <p className="text-on-surface-variant font-medium">Join the Luminous Executive ecosystem today.</p>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center justify-between mb-12 relative">
            <div className="absolute top-1/2 left-0 w-full h-[2px] bg-white/5 -z-10"></div>
            
            {/* Step 1 */}
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-on-primary-fixed font-black shadow-lg shadow-primary/20 border border-primary/30">
                1
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-primary">Basic Info</span>
            </div>
            
            {/* Connection Line Highlight */}
            <div className="absolute top-1/2 left-[10%] w-[35%] h-[2px] bg-primary/50 shadow-[0_0_8px_rgba(255,135,188,0.5)] -z-10"></div>
            
            {/* Step 2 */}
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-surface-container-highest border border-outline-variant flex items-center justify-center text-on-surface-variant font-bold">
                2
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Password</span>
            </div>
          </div>

          {/* Form Content */}
          <form onSubmit={handleRegister} className="space-y-6">
            
            {/* Field Group: Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Full Name</label>
                <div className="relative group">
                  <input className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant focus:border-primary/50 focus:ring-2 focus:ring-primary/30 rounded-xl py-3.5 px-4 text-sm font-medium text-on-surface placeholder:text-outline-variant transition-all outline-none" placeholder="Nguyễn Văn A" type="text" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Phone Number</label>
                <div className="relative group">
                  <input className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant focus:border-primary/50 focus:ring-2 focus:ring-primary/30 rounded-xl py-3.5 px-4 text-sm font-medium text-on-surface placeholder:text-outline-variant transition-all outline-none" placeholder="0909 000 000" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Email Address</label>
              <div className="relative group">
                <input className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant focus:border-primary/50 focus:ring-2 focus:ring-primary/30 rounded-xl py-3.5 px-4 text-sm font-medium text-on-surface placeholder:text-outline-variant transition-all outline-none" placeholder="email@luminous.com" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
            </div>

            {/* Field Group: Password */}
            <div className="pt-6 mt-6 border-t border-outline-variant space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Create Password</label>
                <div className="relative flex items-center">
                  <input 
                    className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant focus:border-primary/50 focus:ring-2 focus:ring-primary/30 rounded-xl py-3.5 px-4 pr-12 text-sm font-medium text-on-surface placeholder:text-outline-variant transition-all outline-none" 
                    placeholder="••••••••••••" 
                    type={showPassword ? 'text' : 'password'} 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required 
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 text-on-surface-variant hover:text-primary transition-colors"
                  >
                    {showPassword ? <MdVisibilityOff size={20} /> : <MdVisibility size={20} />}
                  </button>
                </div>
                {/* Password Strength */}
                <div className="px-1 pt-2 space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-on-surface-variant">
                    <span>Strength: <span className="text-primary ml-1">Robust</span></span>
                    <span className="text-secondary">85%</span>
                  </div>
                  <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden shadow-inner">
                    <div className="h-full w-[85%] bg-gradient-to-r from-primary to-secondary rounded-full shadow-[0_0_10px_rgba(255,135,188,0.8)]"></div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Confirm Password</label>
                <div className="relative flex items-center">
                  <input 
                    className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant focus:border-primary/50 focus:ring-2 focus:ring-primary/30 rounded-xl py-3.5 px-4 pr-12 text-sm font-medium text-on-surface placeholder:text-outline-variant transition-all outline-none" 
                    placeholder="••••••••••••" 
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)} 
                    required 
                  />
                  <button 
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 text-on-surface-variant hover:text-primary transition-colors"
                  >
                     {showConfirmPassword ? <MdVisibilityOff size={20} /> : <MdVisibility size={20} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Terms */}
            <div className="flex items-start gap-3 px-1 pt-4">
              <div className="flex items-center h-5 mt-0.5">
                <input 
                  className="w-4 h-4 rounded border-outline-variant bg-surface-container-low text-primary focus:ring-primary/30 focus:ring-offset-0 checked:bg-primary checked:border-primary cursor-pointer" 
                  type="checkbox" 
                  required 
                />
              </div>
              <label className="text-xs text-on-surface-variant font-medium leading-relaxed">
                I agree to the <a className="text-primary font-bold hover:underline transition-all" href="#">Terms of Service</a> and <a className="text-primary font-bold hover:underline transition-all" href="#">Privacy Policy</a>.
              </label>
            </div>

            {/* Actions */}
            <div className="pt-4 space-y-5">
              {error && (
                <div className="bg-error/10 border border-error/20 rounded-xl px-4 py-3 text-error text-sm font-bold">
                  {error}
                </div>
              )}

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl bg-gradient-to-br from-primary to-secondary text-on-primary-fixed font-black tracking-wide uppercase text-sm shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all hover:scale-[1.02] active:scale-[0.98] border border-primary/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Đang xử lý...' : 'Complete Registration'}
              </button>
              <p className="text-center text-sm font-medium text-on-surface-variant">
                Already have an account? 
                <Link to="/login" className="text-secondary font-bold hover:text-primary hover:underline underline-offset-4 ml-2 transition-colors">Log In here</Link>
              </p>
            </div>
          </form>

        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-6 px-8 md:px-12 flex flex-col md:flex-row justify-between items-center bg-surface/50 backdrop-blur-md border-t border-outline-variant gap-4 fixed bottom-0 z-0 text-center md:text-left pointer-events-none">
        <span className="text-xs font-medium text-on-surface-variant pointer-events-auto">
          © 2024 Luminous Executive. All rights reserved.
        </span>
        <div className="flex gap-6 pointer-events-auto">
          <a className="text-xs font-medium text-on-surface-variant hover:text-primary transition-colors" href="#">Privacy Policy</a>
          <a className="text-xs font-medium text-on-surface-variant hover:text-primary transition-colors" href="#">Terms of Service</a>
          <a className="text-xs font-medium text-on-surface-variant hover:text-primary transition-colors" href="#">Cookie Settings</a>
        </div>
      </footer>
    </div>
  );
}
