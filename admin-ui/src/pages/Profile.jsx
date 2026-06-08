import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProfile, updateProfile, changePassword, resetProfileState } from "../store/slices/profileSlice";
import { uploadImage } from '../api/uploadApi';
import { 
  MdEdit, MdMail, MdPerson, MdSecurity, MdHistory, 
  MdSave, MdUpdate, MdPersonAdd, MdVerifiedUser, MdCheckCircle, MdClose
} from 'react-icons/md';
import Button from '../components/ui/Button';

export default function Profile() {
  const dispatch = useDispatch();
  const { data: profile, loading, updateSuccess, passwordSuccess } = useSelector((state) => state.profile);

  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);

  const [activeTab, setActiveTab] = useState('info');
  const [formData, setFormData] = useState({ name: '', phone: '', avatar: '' });
  const [passData, setPassData] = useState({ oldPassword: '', newPassword: '' });

  useEffect(() => {
    dispatch(fetchProfile());
  }, [dispatch]);

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        phone: profile.phone || '',
        avatar: profile.avatarUrl || profile.avatar || ''
      });
    }
  }, [profile]);

  useEffect(() => {
    if (updateSuccess || passwordSuccess) {
      setTimeout(() => dispatch(resetProfileState()), 3000);
      if (passwordSuccess) setPassData({ oldPassword: '', newPassword: '' });
    }
  }, [updateSuccess, passwordSuccess, dispatch]);

  const handleUpdateInfo = () => {
    dispatch(updateProfile(formData));
  };

  const handleChangePassword = () => {
    dispatch(changePassword(passData));
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const url = await uploadImage(file, 'avatars');
      setFormData(prev => ({ ...prev, avatar: url }));
    } catch (error) {
      console.error('Lỗi tải ảnh:', error);
      alert('Không thể tải ảnh. Vui lòng thử lại sau.');
    } finally {
      setIsUploading(false);
    }
  };

  if (!profile) return <div className="p-8 text-on-surface">Đang tải hồ sơ...</div>;

  return (
    <div className="flex flex-col h-full relative space-y-10 pb-20 max-w-7xl mx-auto">
      
      {/* Top Section: Header */}
      <section className="mb-8 flex flex-col md:flex-row items-end gap-8 relative mt-6">
        <div className="relative group shrink-0">
          <div className="w-40 h-40 rounded-[1.5rem] overflow-hidden shadow-2xl ring-4 ring-surface-container-highest">
            <img className="w-full h-full object-cover" src={formData.avatar || profile.avatarUrl || profile.avatar || `https://ui-avatars.com/api/?name=${profile.name}&background=random`} alt={profile.name} />
          </div>
          <button 
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-2 right-2 p-2 bg-gradient-to-br from-primary to-secondary rounded-xl text-on-primary-fixed shadow-lg hover:scale-110 transition-transform disabled:opacity-50 disabled:cursor-wait">
            {isUploading ? (
              <div className="w-5 h-5 border-2 border-[#5c0036] border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <MdEdit size={20} />
            )}
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleAvatarChange} 
          />
        </div>
        <div className="flex-1 pb-2 w-full text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-3 mb-2">
            <h2 className="text-4xl font-extrabold tracking-tight text-on-surface">{profile.name}</h2>
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gradient-to-br from-primary to-secondary text-on-primary-fixed">{profile.role?.name}</span>
          </div>
          <p className="text-on-surface-variant flex items-center justify-center md:justify-start gap-2 font-medium">
            <MdMail className="text-sm" />
            {profile.email}
          </p>
        </div>
      </section>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Main Form Area (Tabbed Interface) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Tabs Header */}
          <div className="flex items-center gap-8 border-b border-surface-container-highest/50">
             <button 
              onClick={() => setActiveTab('info')}
              className={`pb-4 font-bold transition-all flex items-center gap-2 ${activeTab === 'info' ? 'text-primary border-b-2 border-primary' : 'text-on-surface-variant hover:text-on-surface'}`}>
              <MdPerson size={18} /> Thông tin Hồ sơ
            </button>
            <button 
              onClick={() => setActiveTab('security')}
              className={`pb-4 font-bold transition-all flex items-center gap-2 ${activeTab === 'security' ? 'text-primary border-b-2 border-primary' : 'text-on-surface-variant hover:text-on-surface'}`}>
              <MdSecurity size={18} /> Bảo mật
            </button>
            <button 
              onClick={() => setActiveTab('activity')}
              className={`pb-4 font-bold transition-all flex items-center gap-2 ${activeTab === 'activity' ? 'text-primary border-b-2 border-primary' : 'text-on-surface-variant hover:text-on-surface'}`}>
              <MdHistory size={18} /> Hoạt động
            </button>
          </div>

          {/* Tab 1: Profile Info */}
          {activeTab === 'info' && (
            <div className="space-y-6">
              {updateSuccess && <div className="text-emerald-400 bg-emerald-400/10 p-3 rounded font-bold text-sm">Cập nhật thông tin thành công!</div>}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Họ và Tên</label>
                <input 
                  className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant rounded-xl focus:border-primary/50 focus:ring-2 focus:ring-primary/20 p-4 text-sm text-on-surface outline-none transition-all" 
                  type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Địa chỉ Email</label>
                <input 
                  className="w-full bg-surface-container-low border border-transparent rounded-xl p-4 text-sm text-on-surface-variant outline-none cursor-not-allowed" 
                  type="email" value={profile.email} disabled />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Số điện thoại</label>
                <input 
                  className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant rounded-xl focus:border-primary/50 focus:ring-2 focus:ring-primary/20 p-4 text-sm text-on-surface outline-none transition-all" 
                  type="text" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
              </div>

              <div className="pt-4 flex justify-end">
                <Button icon={<MdSave />} size="lg" onClick={handleUpdateInfo} isLoading={loading}>Cập nhật Hồ sơ</Button>
              </div>
            </div>
          )}

          {/* Tab 2: Security */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              {passwordSuccess && <div className="text-emerald-400 bg-emerald-400/10 p-3 rounded font-bold text-sm">Đổi mật khẩu thành công!</div>}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Mật khẩu hiện tại</label>
                <input 
                  className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant rounded-xl focus:border-primary/50 focus:ring-2 focus:ring-primary/20 p-4 text-sm text-on-surface outline-none transition-all" 
                  type="password" value={passData.oldPassword} onChange={(e) => setPassData({...passData, oldPassword: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Mật khẩu mới</label>
                <input 
                  className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant rounded-xl focus:border-primary/50 focus:ring-2 focus:ring-primary/20 p-4 text-sm text-on-surface outline-none transition-all" 
                  type="password" value={passData.newPassword} onChange={(e) => setPassData({...passData, newPassword: e.target.value})} />
              </div>
              <div className="pt-4 flex justify-end">
                <Button icon={<MdSave />} size="lg" onClick={handleChangePassword} isLoading={loading}>Đổi mật khẩu</Button>
              </div>
            </div>
          )}

          {/* Tab 3: Activity (Teaser) */}
          {activeTab === 'activity' && (
            <div className="pt-4">
              <h3 className="text-lg font-bold mb-6 text-on-surface">Nhật ký hoạt động gần đây</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-surface-container-low border border-outline-variant rounded-xl">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                      <MdUpdate size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-on-surface">Đăng nhập</p>
                      <p className="text-[10px] text-on-surface-variant font-medium mt-0.5">Xác thực hệ thống</p>
                    </div>
                  </div>
                  <span className="text-xs text-on-surface-variant font-medium">Vừa xong</span>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Right Panel: Account Summary */}
        <aside className="lg:col-span-4 space-y-8">
          
          <div className="p-8 bg-surface-container-low rounded-[1.5rem] relative overflow-hidden shadow-xl border border-outline-variant group">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/10 blur-[60px] group-hover:bg-primary/20 transition-all duration-700"></div>
            <h3 className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant mb-6">Tổng quan Tài khoản</h3>
            
            <div className="space-y-6">
              <div className="flex justify-between items-center text-sm">
                <span className="text-on-surface-variant font-medium">Vai trò</span>
                <span className="font-bold text-on-surface">{profile.role?.name}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-on-surface-variant font-medium">Trạng thái</span>
                <span className="flex items-center gap-1.5 font-bold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  {profile.status}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-on-surface-variant font-medium">Ngày tham gia</span>
                <span className="font-bold text-on-surface">{new Date(profile.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Security Badge Card */}
          <div className="p-8 bg-gradient-to-br from-secondary/10 to-primary/5 rounded-[1.5rem] border border-secondary/20 text-center shadow-lg">
            <div className="w-14 h-14 rounded-2xl bg-secondary/20 border border-secondary/30 flex items-center justify-center mx-auto mb-5 shadow-inner">
              <MdVerifiedUser className="text-secondary size-7" />
            </div>
            <h4 className="text-lg font-black text-on-surface mb-2">Điểm Bảo mật: Cao</h4>
            <p className="text-xs font-medium text-on-surface-variant mb-5 leading-relaxed">Tài khoản của bạn được bảo vệ tốt.</p>
          </div>

        </aside>
      </div>

    </div>
  );
}
