import React, { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRoles, createRole, updateRolePermissions } from '../store/slices/roleSlice';
import { MdSearch, MdAdd, MdVerifiedUser, MdGroup, MdAddCircle, MdInfo, MdClose, MdExpandMore, MdShield } from 'react-icons/md';
import toast from 'react-hot-toast';

const MODULES = ['Dashboard', 'Products', 'Categories', 'Brands', 'Orders', 'Customers', 'Reviews', 'Coupons', 'Inventory', 'Analytics', 'Staff', 'Roles', 'Settings'];
const ACTIONS = ['VIEW', 'CREATE', 'UPDATE', 'DELETE'];

export default function Roles() {
  const dispatch = useDispatch();
  const { items: roles, loading } = useSelector(state => state.roles);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [pendingPermissions, setPendingPermissions] = useState([]);
  
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '', cloneFrom: '' });

  useEffect(() => {
    dispatch(fetchRoles());
  }, [dispatch]);

  // Set default selected role when roles load
  useEffect(() => {
    if (roles.length > 0 && !selectedRoleId) {
      setSelectedRoleId(roles[0].roleId);
    }
  }, [roles]);

  const selectedRole = useMemo(() => roles.find(r => r.roleId === selectedRoleId) || null, [roles, selectedRoleId]);

  // Sync pending permissions when selected role changes
  useEffect(() => {
    if (selectedRole) {
      setPendingPermissions([...(selectedRole.permissions || [])]);
    }
  }, [selectedRole]);

  const hasUnsavedChanges = useMemo(() => {
    if (!selectedRole) return false;
    const current = selectedRole.permissions || [];
    if (current.length !== pendingPermissions.length) return true;
    const currentSet = new Set(current);
    return pendingPermissions.some(p => !currentSet.has(p));
  }, [selectedRole, pendingPermissions]);

  const handleTogglePermission = (module, action) => {
    const permString = `${module.toUpperCase()}_${action}`;
    setPendingPermissions(prev => 
      prev.includes(permString) 
        ? prev.filter(p => p !== permString)
        : [...prev, permString]
    );
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      const allPerms = [];
      MODULES.forEach(mod => {
        ACTIONS.forEach(act => {
          allPerms.push(`${mod.toUpperCase()}_${act}`);
        });
      });
      setPendingPermissions(allPerms);
    } else {
      setPendingPermissions([]);
    }
  };

  const isAllSelected = pendingPermissions.length === (MODULES.length * ACTIONS.length);

  const handleSaveChanges = async () => {
    if (!selectedRole) return;
    const result = await dispatch(updateRolePermissions({ roleId: selectedRole.roleId, permissions: pendingPermissions }));
    if (updateRolePermissions.fulfilled.match(result)) {
      toast.success('Lưu cấu hình quyền thành công!');
    }
  };

  const handleCreateRole = async () => {
    if (!formData.name.trim()) {
      toast.error('Vui lòng nhập tên Vai trò');
      return;
    }
    let initialPermissions = [];
    if (formData.cloneFrom) {
      const cloneTarget = roles.find(r => r.roleId.toString() === formData.cloneFrom);
      if (cloneTarget) initialPermissions = [...cloneTarget.permissions];
    }

    const payload = {
      name: formData.name,
      description: formData.description,
      permissions: initialPermissions
    };

    const result = await dispatch(createRole(payload));
    if (createRole.fulfilled.match(result)) {
      toast.success('Tạo Vai trò thành công!');
      setIsDrawerOpen(false);
      setFormData({ name: '', description: '', cloneFrom: '' });
      setSelectedRoleId(result.payload.roleId);
    }
  };

  const filteredRoles = roles.filter(r => r.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="flex flex-col h-full relative space-y-10 pb-20 mx-auto max-w-[1600px]">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4 mt-6 mb-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-on-surface tracking-tight mb-2">Quản lý <span className="text-primary">Vai trò & Quyền</span></h1>
          <p className="text-on-surface-variant max-w-2xl font-medium">Xác định quyền truy cập cấp quản trị và quyền module chi tiết cho không gian làm việc doanh nghiệp của bạn.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative group">
            <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary transition-colors" size={20} />
            <input 
              className="bg-surface-container-low border-transparent hover:border-outline-variant rounded-xl pl-12 pr-6 py-3 w-full sm:w-64 text-sm focus:ring-2 focus:ring-primary/30 transition-all text-on-surface outline-none" 
              placeholder="Tìm kiếm vai trò..." 
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={() => { setFormData({ name: '', description: '', cloneFrom: '' }); setIsDrawerOpen(true); }} className="flex items-center justify-center gap-2 bg-gradient-to-br from-primary to-secondary text-on-primary-fixed px-6 py-3 rounded-xl font-bold active:scale-95 transition-all shadow-xl shadow-primary/20 hover:scale-[1.02] border border-primary/30">
            <MdAdd size={20} /> Thêm Vai trò
          </button>
        </div>
      </div>

      {/* Split Layout */}
      <div className="grid grid-cols-12 gap-8 items-start px-4">
        
        {/* Left Side: Role List */}
        <div className="col-span-12 xl:col-span-4 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-primary mb-4 ml-2">Vai trò hiện có</h3>
          
          {filteredRoles.map(role => {
            const isSelected = selectedRole?.roleId === role.roleId;
            return (
              <div 
                key={role.roleId} 
                onClick={() => setSelectedRoleId(role.roleId)}
                className={`p-6 rounded-xl transition-all cursor-pointer relative overflow-hidden group ${isSelected ? 'bg-surface-container-highest border-l-4 border-primary' : 'bg-surface-container-low hover:bg-surface-container border-l-4 border-transparent'}`}
              >
                {role.isSystem && (
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <MdVerifiedUser size={60} />
                  </div>
                )}
                <div className="flex justify-between items-start mb-3 relative z-10">
                  <h4 className={`text-lg font-bold ${isSelected ? 'text-on-surface' : 'text-on-surface-variant group-hover:text-on-surface'}`}>{role.name}</h4>
                  <span className={`px-2 py-1 text-[10px] font-bold rounded uppercase ${role.isSystem ? 'bg-primary/20 text-primary' : 'bg-surface-container-highest text-on-surface-variant'}`}>
                    {role.isSystem ? 'Toàn quyền' : 'Tùy chỉnh'}
                  </span>
                </div>
                <p className="text-sm text-on-surface-variant mb-6 leading-relaxed relative z-10">{role.description || 'Không có mô tả.'}</p>
                <div className={`flex items-center gap-2 text-xs font-medium relative z-10 ${isSelected ? 'text-on-surface' : 'text-on-surface-variant'}`}>
                  <MdGroup size={16} /> {role.userCount || 0} Người dùng
                </div>
              </div>
            );
          })}

          <button onClick={() => { setFormData({ name: '', description: '', cloneFrom: '' }); setIsDrawerOpen(true); }} className="w-full py-4 border-2 border-dashed border-outline-variant/50 rounded-xl text-on-surface-variant hover:border-primary/50 hover:text-primary transition-all text-sm font-medium flex items-center justify-center gap-2">
            <MdAddCircle size={20} /> Tạo vai trò tùy chỉnh
          </button>
        </div>

        {/* Right Side: Permission Panel */}
        <div className="col-span-12 xl:col-span-8 bg-surface-container rounded-xl overflow-hidden relative shadow-2xl border border-outline-variant">
          
          {/* Sticky Panel Header */}
          <div className="sticky top-20 z-30 bg-surface-container/90 backdrop-blur-md px-8 py-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold text-on-surface">Permissions for <span className="text-primary">{selectedRole?.name || '...'}</span></h2>
              <p className="text-xs text-on-surface-variant mt-1">Configure fine-grained access capabilities</p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => setPendingPermissions([...(selectedRole?.permissions || [])])}
                className="px-4 py-2 text-sm font-bold text-on-surface-variant hover:text-on-surface transition-colors"
                disabled={!hasUnsavedChanges}
              >
                Đặt lại
              </button>
              <div className="flex items-center gap-3 bg-surface-container-highest px-4 py-2 rounded-lg border border-outline-variant">
                <span className="text-xs font-bold text-on-surface-variant uppercase">Chọn tất cả</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={isAllSelected} onChange={e => handleSelectAll(e.target.checked)} />
                  <div className="w-11 h-6 bg-surface-bright peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            </div>
          </div>

          {/* Permission Matrix Table */}
          <div className="px-8 pt-8 pb-32 overflow-x-auto">
            <table className="w-full text-left border-separate border-spacing-y-4 min-w-[600px]">
              <thead>
                <tr className="text-on-surface-variant text-[10px] uppercase tracking-[0.2em] font-black">
                  <th className="pb-2 pl-4">Module</th>
                  <th className="pb-2 text-center">View</th>
                  <th className="pb-2 text-center">Create</th>
                  <th className="pb-2 text-center">Update</th>
                  <th className="pb-2 text-center">Delete</th>
                </tr>
              </thead>
              <tbody className="space-y-4">
                {MODULES.map(module => (
                  <tr key={module} className="bg-surface-container-low group hover:bg-surface-container-high transition-colors">
                    <td className="py-4 pl-4 rounded-l-xl font-bold text-on-surface">{module}</td>
                    {ACTIONS.map((action, idx) => {
                      const isChecked = pendingPermissions.includes(`${module.toUpperCase()}_${action}`);
                      return (
                        <td key={action} className={`py-4 text-center ${idx === 3 ? 'rounded-r-xl' : ''}`}>
                          <input 
                            type="checkbox" 
                            checked={isChecked}
                            onChange={() => handleTogglePermission(module, action)}
                            className="rounded border-none bg-surface-bright text-primary focus:ring-0 w-5 h-5 cursor-pointer hover:scale-110 transition-transform" 
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Sticky Save Bar */}
          <div className={`absolute bottom-0 left-0 right-0 bg-surface-container-highest/90 backdrop-blur-xl border-t border-outline-variant p-6 flex justify-end items-center gap-4 transition-transform duration-300 ${hasUnsavedChanges ? 'translate-y-0' : 'translate-y-full'}`}>
            <span className="text-on-surface-variant text-sm flex items-center gap-2">
              <MdInfo size={16} className="text-secondary" /> Phát hiện thay đổi chưa lưu
            </span>
            <button onClick={handleSaveChanges} className="px-8 py-3 bg-gradient-to-br from-primary to-secondary text-on-primary-fixed rounded-xl font-black shadow-lg shadow-primary/20 active:scale-95 hover:scale-[1.02] transition-all border border-primary/30">
              Lưu thay đổi
            </button>
          </div>
        </div>
      </div>

      {/* Side Drawer: Add Role */}
      <div className={`fixed inset-0 z-[100] transition-all duration-500 flex justify-end ${isDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsDrawerOpen(false)}></div>
        
        <div className={`absolute right-0 top-0 h-full w-full max-w-md bg-surface-container-low shadow-[-20px_0_60px_-15px_rgba(0,0,0,0.5)] flex flex-col transform transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="p-8 flex items-center justify-between border-b border-outline-variant bg-surface-container/50 backdrop-blur-xl">
            <div>
              <h2 className="text-2xl font-black text-on-surface tracking-tight">Tạo Vai trò mới</h2>
              <p className="text-xs font-medium text-on-surface-variant mt-1">Thiết lập nhóm vai trò mới hệ thống</p>
            </div>
            <button onClick={() => setIsDrawerOpen(false)} className="w-10 h-10 rounded-full hover:bg-surface-bright flex items-center justify-center transition-colors border border-outline-variant">
              <MdClose size={20} className="text-on-surface-variant hover:text-on-surface" />
            </button>
          </div>
          
          <div className="space-y-8 flex-1 overflow-y-auto p-8 hide-scrollbar">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest font-black text-primary ml-1">Tên Vai trò</label>
              <input 
                className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-primary/40 text-sm font-bold text-on-surface outline-none transition-all placeholder:text-outline/50" 
                placeholder="e.g. Regional Support" 
                type="text"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest font-black text-on-surface-variant ml-1">Mô tả ngẵn</label>
              <textarea 
                className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-xl px-4 py-4 focus:ring-2 focus:ring-primary/40 text-sm font-medium text-on-surface outline-none transition-all placeholder:text-outline/50 resize-none leading-relaxed" 
                placeholder="Describe the responsibilities..." 
                rows="4"
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
              ></textarea>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest font-black text-on-surface-variant ml-1">Sao chép quyền từ</label>
              <div className="relative group">
                <select 
                  className="w-full appearance-none bg-surface-container border border-transparent hover:border-outline-variant rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-primary/40 text-sm font-semibold text-on-surface outline-none cursor-pointer transition-all"
                  value={formData.cloneFrom}
                  onChange={e => setFormData({ ...formData, cloneFrom: e.target.value })}
                >
                  <option value="">Làm trống (Trống quyền)</option>
                  {roles.map(r => (
                    <option key={r.roleId} value={r.roleId}>{r.name}</option>
                  ))}
                </select>
                <MdExpandMore className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant" size={20} />
              </div>
              <p className="text-[10px] text-on-surface-variant italic ml-1 mt-2">Dữ liệu ma trận quyền sẽ được tick sẵn giống hệt bản gốc để bạn chỉnh sửa nhanh hơn.</p>
            </div>
            
            <div className="p-6 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-xl border border-primary/20">
              <div className="flex items-center gap-2 mb-2 text-primary">
                <MdShield size={18} />
                <span className="font-bold text-sm">Security Best Practice</span>
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed">Luôn tuân theo nguyên tắc quyền tối thiểu (Least Privilege). Chỉ nên cấp những quyền nhỏ nhất thật sự cần thiết cho công việc.</p>
            </div>
          </div>
          <div className="p-6 border-t border-outline-variant bg-surface-container/80 backdrop-blur-xl flex gap-4">
            <button onClick={() => setIsDrawerOpen(false)} className="flex-1 bg-surface-container border border-outline-variant text-on-surface font-bold py-3.5 rounded-xl hover:bg-surface-bright transition-colors active:scale-95 text-sm">Huỷ</button>
            <button onClick={handleCreateRole} className="flex-[2] bg-gradient-to-r from-primary to-secondary text-on-primary-fixed font-black py-3.5 rounded-xl shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-transform text-sm border border-primary/30">Tạo Vai trò</button>
          </div>
        </div>
      </div>
    </div>
  );
}
