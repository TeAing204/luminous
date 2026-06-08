import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchStaffById, updateStaff, toggleStaffStatus, clearCurrentStaff } from '../store/slices/staffSlice';
import { fetchRoles } from '../store/slices/roleSlice';
import { 
  MdPerson, MdSecurity, MdHistory, MdMail, MdVerifiedUser,
  MdSave, MdArrowBack, MdBlock, MdLockOpen
} from 'react-icons/md';
import Button from '../components/ui/Button';
import { ClipLoader } from 'react-spinners';
import toast from 'react-hot-toast';
import auditLogApi from '../api/auditLogApi';

export default function StaffDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { currentStaff: profile, loadingDetail, loading } = useSelector(state => state.staff);
  const { items: roles } = useSelector(state => state.roles);
  const { user: currentUser } = useSelector(state => state.auth);

  const isSelf = profile?.userId === currentUser?.id;

  const [activeTab, setActiveTab] = useState('info');
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', roleId: '' });
  const [passData, setPassData] = useState({ password: '' });
  const [logs, setLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  useEffect(() => {
    dispatch(fetchStaffById(id));
    dispatch(fetchRoles());

    return () => {
      dispatch(clearCurrentStaff());
    };
  }, [dispatch, id]);

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        phone: profile.phone || '',
        email: profile.email || '',
        roleId: profile.role?.roleId || ''
      });
      fetchStaffLogs(profile.email);
    }
  }, [profile]);

  const fetchStaffLogs = async (email) => {
    setLoadingLogs(true);
    try {
      const res = await auditLogApi.getAll({ page: 0, size: 20, sortBy: 'createdAt', sortDir: 'desc', keyword: email });
      setLogs(res.data.content);
    } catch (error) {
      console.error('Lỗi lấy audit logs', error);
    } finally {
      setLoadingLogs(false);
    }
  };

  const handleUpdateInfo = async () => {
    if (isSelf) {
      toast.error('Bạn không thể tự đổi quyền của chính mình tại đây. Vui lòng sử dụng trang Cá nhân.');
      return;
    }
    if (!formData.name || !formData.roleId) {
      toast.error('Vui lòng điền đầy đủ tên và phân quyền');
      return;
    }
    const result = await dispatch(updateStaff({ id, data: formData }));
    if (updateStaff.fulfilled.match(result)) {
      toast.success('Cập nhật thông tin thành công!');
    } else {
      toast.error(result.payload || 'Cập nhật thất bại');
    }
  };

  const handleChangePassword = async () => {
    // Gửi data gồm thông tin cơ bản + password "FORCE_RESET" để backend sinh tự động
    const dataWithPass = { ...formData, password: 'FORCE_RESET' };
    const result = await dispatch(updateStaff({ id, data: dataWithPass }));
    
    if (updateStaff.fulfilled.match(result)) {
      toast.success('Cấp lại mật khẩu thành công! Hệ thống đã gửi email cho nhân viên.');
    } else {
      toast.error(result.payload || 'Đổi mật khẩu thất bại');
    }
  };

  const handleToggleStatus = async () => {
    if (isSelf) {
      toast.error('Bạn không thể tự khoá/mở khoá tài khoản của chính mình!');
      return;
    }
    const result = await dispatch(toggleStaffStatus(id));
    if (toggleStaffStatus.fulfilled.match(result)) {
      toast.success(`Tài khoản đã được ${profile.status === 'ACTIVE' ? 'KHOÁ' : 'MỞ KHOÁ'}`);
      dispatch(fetchStaffById(id));
    } else {
      toast.error(result.payload || 'Có lỗi xảy ra');
    }
  };

  if (loadingDetail || !profile) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <ClipLoader color="#FF87BC" size={40} />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full relative space-y-10 pb-20 max-w-7xl mx-auto">
      
      {/* Back button */}
      <div className="pt-4">
        <button 
          onClick={() => navigate('/staff')}
          className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors text-sm font-bold"
        >
          <MdArrowBack size={18} /> Quay lại danh sách
        </button>
      </div>

      {/* Top Section: Header */}
      <section className="mb-8 flex flex-col md:flex-row items-end gap-8 relative mt-2">
        <div className="relative group shrink-0">
          <div className="w-40 h-40 rounded-[1.5rem] overflow-hidden shadow-2xl ring-4 ring-surface-container-highest">
            <img className="w-full h-full object-cover" src={profile.avatarUrl || profile.avatar || `https://ui-avatars.com/api/?name=${profile.name}&background=random`} alt={profile.name} />
          </div>
        </div>
        <div className="flex-1 pb-2 w-full text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-3 mb-2">
            <h2 className="text-4xl font-extrabold tracking-tight text-on-surface">{profile.name}</h2>
            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${profile.role?.name === 'Admin' ? 'bg-primary/20 text-primary' : 'bg-surface-container-highest text-on-surface'}`}>
              {profile.role?.name}
            </span>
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
          <div className="flex flex-wrap items-center gap-8 border-b border-surface-container-highest/50">
             <button 
              onClick={() => setActiveTab('info')}
              className={`pb-4 font-bold transition-all flex items-center gap-2 ${activeTab === 'info' ? 'text-primary border-b-2 border-primary' : 'text-on-surface-variant hover:text-on-surface'}`}>
              <MdPerson size={18} /> General Info
            </button>
            <button 
              onClick={() => setActiveTab('security')}
              className={`pb-4 font-bold transition-all flex items-center gap-2 ${activeTab === 'security' ? 'text-primary border-b-2 border-primary' : 'text-on-surface-variant hover:text-on-surface'}`}>
              <MdSecurity size={18} /> Security & Passwords
            </button>
            <button 
              onClick={() => setActiveTab('logs')}
              className={`pb-4 font-bold transition-all flex items-center gap-2 ${activeTab === 'logs' ? 'text-primary border-b-2 border-primary' : 'text-on-surface-variant hover:text-on-surface'}`}>
              <MdHistory size={18} /> Recent Activity
            </button>
          </div>

          {/* Tab 1: Profile Info */}
          {activeTab === 'info' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Full Name</label>
                  <input 
                    className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant rounded-xl focus:border-primary/50 focus:ring-2 focus:ring-primary/20 p-4 text-sm font-bold text-on-surface outline-none transition-all disabled:opacity-70 disabled:cursor-not-allowed" 
                    type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} disabled={isSelf} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Phone Number</label>
                  <input 
                    className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant rounded-xl focus:border-primary/50 focus:ring-2 focus:ring-primary/20 p-4 text-sm font-bold text-on-surface outline-none transition-all disabled:opacity-70 disabled:cursor-not-allowed" 
                    type="text" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} disabled={isSelf} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Email Address (Read-only)</label>
                  <input 
                    className="w-full bg-surface-container-low border border-transparent rounded-xl p-4 text-sm font-bold text-on-surface-variant outline-none cursor-not-allowed" 
                    type="email" value={formData.email} disabled />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Role / Permission</label>
                  <select 
                    className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant rounded-xl focus:border-primary/50 focus:ring-2 focus:ring-primary/20 p-4 text-sm font-bold text-on-surface outline-none transition-all cursor-pointer appearance-none disabled:opacity-70 disabled:cursor-not-allowed" 
                    value={formData.roleId} 
                    onChange={(e) => setFormData({...formData, roleId: e.target.value})}
                    disabled={isSelf}
                  >
                    <option value="" disabled>-- Chọn role --</option>
                    {roles && roles.filter(r => r.name !== 'CUSTOMER').map(r => (
                      <option key={r.roleId} value={r.roleId}>{r.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {!isSelf && (
                <div className="pt-4 flex justify-end">
                  <Button icon={<MdSave />} size="lg" onClick={handleUpdateInfo} isLoading={loading}>Save Changes</Button>
                </div>
              )}
              {isSelf && (
                <div className="pt-4 text-xs text-on-surface-variant text-center border-t border-outline-variant/30 mt-4 pt-4">
                  Bạn không thể tự chỉnh sửa thông tin hoặc phân quyền của chính mình tại đây. Vui lòng sử dụng trang <strong>Hồ sơ Cá nhân</strong>.
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Security */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <div className="p-6 bg-surface-container border border-primary/20 rounded-2xl">
                <h3 className="text-sm font-bold text-primary mb-2">Force Reset Password</h3>
                <p className="text-xs text-on-surface-variant mb-6">Bạn đang thực hiện thao tác cấp lại mật khẩu mới cho nhân viên này. Hệ thống sẽ tự động tạo một mật khẩu ngẫu nhiên an toàn và gửi trực tiếp vào email của nhân viên. Nhân viên sẽ <strong>bắt buộc phải đổi lại mật khẩu này</strong> trong lần đăng nhập đầu tiên.</p>
                
                {isSelf ? (
                  <div className="pt-4 text-xs text-error font-medium">Bạn không thể sử dụng chức năng Force Reset cho chính mình. Hãy tự đổi mật khẩu ở trang Hồ sơ.</div>
                ) : (
                  <div className="pt-6">
                    <Button icon={<MdSecurity />} size="lg" onClick={handleChangePassword} isLoading={loading}>Cấp lại mật khẩu tự động</Button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 3: Logs */}
          {activeTab === 'logs' && (
            <div className="space-y-6">
              <div className="bg-surface-container rounded-xl overflow-hidden shadow-lg border border-outline-variant">
                <div className="overflow-x-auto max-h-[500px]">
                  <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 bg-surface-container-high/90 backdrop-blur z-10">
                      <tr className="border-b border-outline-variant">
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Thời gian</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Hành động</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Đối tượng</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Chi tiết</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/30">
                      {loadingLogs ? (
                        <tr>
                          <td colSpan="4" className="text-center py-10"><ClipLoader color="#FF87BC" size={24} /></td>
                        </tr>
                      ) : logs.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="text-center py-10 text-on-surface-variant text-sm">Chưa có nhật ký hoạt động nào.</td>
                        </tr>
                      ) : (
                        logs.map((log) => (
                          <tr key={log.id} className="hover:bg-surface-container-highest/50 transition-colors">
                            <td className="px-6 py-4 text-xs font-medium whitespace-nowrap">{new Date(log.createdAt).toLocaleString('vi-VN')}</td>
                            <td className="px-6 py-4">
                              {log.action === 'CREATE' && <span className="bg-success/10 text-success text-[10px] font-bold px-2 py-1 rounded">CREATE</span>}
                              {log.action === 'UPDATE' && <span className="bg-warning/10 text-warning text-[10px] font-bold px-2 py-1 rounded">UPDATE</span>}
                              {log.action === 'DELETE' && <span className="bg-error/10 text-error text-[10px] font-bold px-2 py-1 rounded">DELETE</span>}
                              {!['CREATE', 'UPDATE', 'DELETE'].includes(log.action) && <span className="bg-outline/10 text-outline text-[10px] font-bold px-2 py-1 rounded">{log.action}</span>}
                            </td>
                            <td className="px-6 py-4 text-xs font-mono">{log.entityName} {log.entityId && `(#${log.entityId})`}</td>
                            <td className="px-6 py-4 text-xs text-on-surface-variant max-w-xs truncate" title={log.details}>{log.details}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Right Panel: Account Summary */}
        <aside className="lg:col-span-4 space-y-8">
          
          <div className="p-8 bg-surface-container-low rounded-[1.5rem] relative overflow-hidden shadow-xl border border-outline-variant group">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/5 blur-[60px] group-hover:bg-primary/20 transition-all duration-700"></div>
            <h3 className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant mb-6">Account Details</h3>
            
            <div className="space-y-6">
              <div className="flex justify-between items-center text-sm">
                <span className="text-on-surface-variant font-medium">User ID</span>
                <span className="font-bold text-on-surface">#{profile.userId}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-on-surface-variant font-medium">Current Role</span>
                <span className="font-bold text-on-surface">{profile.role?.name}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-on-surface-variant font-medium">Status</span>
                <span className={`flex items-center gap-1.5 font-bold px-2 py-0.5 rounded ${profile.status === 'ACTIVE' ? 'text-emerald-400 bg-emerald-400/10' : 'text-red-400 bg-red-400/10'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${profile.status === 'ACTIVE' ? 'bg-emerald-400' : 'bg-red-400'}`}></span>
                  {profile.status}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-on-surface-variant font-medium">Employed Since</span>
                <span className="font-bold text-on-surface">{new Date(profile.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Action Zone Badge */}
          {!isSelf && (
            <div className={`p-8 bg-surface-container border rounded-[1.5rem] text-center shadow-lg transition-colors duration-300 ${profile.status === 'ACTIVE' ? 'border-red-500/10 hover:border-red-500/30' : 'border-emerald-500/10 hover:border-emerald-500/30'}`}>
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-inner ${profile.status === 'ACTIVE' ? 'bg-red-500/10 border border-red-500/20 text-red-500' : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-500'}`}>
                {profile.status === 'ACTIVE' ? <MdBlock size={28} /> : <MdLockOpen size={28} />}
              </div>
              <h4 className="text-lg font-black text-on-surface mb-2">{profile.status === 'ACTIVE' ? 'Lock Account' : 'Unlock Account'}</h4>
              <p className="text-xs font-medium text-on-surface-variant mb-6 leading-relaxed">
                {profile.status === 'ACTIVE' 
                  ? 'Nhân viên sẽ bị đăng xuất ngay lập tức và không thể truy cập hệ thống nếu bạn khoá tài khoản này.' 
                  : 'Khôi phục quyền truy cập cho nhân viên này vào lại hệ thống.'}
              </p>
              <button 
                onClick={handleToggleStatus}
                className={`w-full py-3 px-4 rounded-xl text-sm font-bold border transition-colors ${
                  profile.status === 'ACTIVE' 
                    ? 'border-red-500/20 text-red-400 hover:bg-red-500/10' 
                    : 'border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10'
                }`}
              >
                {loading ? 'Đang xử lý...' : (profile.status === 'ACTIVE' ? 'Xác nhận Khoá' : 'Xác nhận Mở Khoá')}
              </button>
            </div>
          )}

        </aside>
      </div>

    </div>
  );
}
