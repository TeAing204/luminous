import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useNavigate } from 'react-router-dom';
import { MdSecurity, MdLockOutline } from 'react-icons/md';
import { fetchCurrentUser } from '../store/slices/authSlice';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import api from '../api/axios';

export default function ForceResetPassword() {
  const { user } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });

  // Nếu user chưa login hoặc không có cờ mustChangePassword thì đá về /
  if (!user) return <Navigate to="/login" replace />;
  if (!user.mustChangePassword) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.newPassword !== formData.confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp!');
      return;
    }
    if (formData.newPassword.length < 6) {
      toast.error('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }

    setLoading(true);
    try {
      await api.put('/profile/password', { oldPassword: formData.oldPassword, newPassword: formData.newPassword });
      toast.success('Đổi mật khẩu thành công!');
      // Gọi fetchCurrentUser để Redux cập nhật lại user (lúc này mustChangePassword đã thành false)
      await dispatch(fetchCurrentUser()).unwrap();
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Đổi mật khẩu thất bại!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col justify-center items-center p-4">
      <div className="bg-surface-container rounded-3xl p-8 w-full max-w-md shadow-2xl border border-primary/20 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-secondary"></div>
        
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <MdSecurity size={32} className="text-primary" />
          </div>
          <h2 className="text-2xl font-black text-on-surface">Đổi Mật Khẩu Bắt Buộc</h2>
          <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">
            Vì lý do bảo mật, bạn bắt buộc phải thay đổi mật khẩu mặc định trước khi có thể truy cập hệ thống.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Mật khẩu hiện tại</label>
            <div className="relative">
              <MdLockOutline size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" />
              <input 
                required
                type="password"
                className="w-full bg-surface-container-low border border-transparent rounded-xl pl-12 pr-4 py-3 focus:ring-2 focus:ring-primary/30 text-on-surface placeholder:text-outline text-sm outline-none transition-all"
                placeholder="Nhập mật khẩu được cấp..."
                value={formData.oldPassword}
                onChange={e => setFormData({ ...formData, oldPassword: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Mật khẩu mới</label>
            <div className="relative">
              <MdLockOutline size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" />
              <input 
                required
                type="password"
                className="w-full bg-surface-container-low border border-transparent rounded-xl pl-12 pr-4 py-3 focus:ring-2 focus:ring-primary/30 text-on-surface placeholder:text-outline text-sm outline-none transition-all"
                placeholder="Tối thiểu 6 ký tự..."
                value={formData.newPassword}
                onChange={e => setFormData({ ...formData, newPassword: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Xác nhận mật khẩu mới</label>
            <div className="relative">
              <MdLockOutline size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" />
              <input 
                required
                type="password"
                className="w-full bg-surface-container-low border border-transparent rounded-xl pl-12 pr-4 py-3 focus:ring-2 focus:ring-primary/30 text-on-surface placeholder:text-outline text-sm outline-none transition-all"
                placeholder="Nhập lại mật khẩu mới..."
                value={formData.confirmPassword}
                onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
              />
            </div>
          </div>

          <div className="pt-4">
            <Button type="submit" size="lg" className="w-full" isLoading={loading}>Cập Nhật Mật Khẩu</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
