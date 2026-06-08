import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchStaff, createStaff } from "../store/slices/staffSlice";
import { fetchRoles } from "../store/slices/roleSlice";
import { useStaffFilter } from '../hooks/useStaffFilter';
import { 
  MdSearch, MdLayers, MdKeyboardArrowDown, MdAdd, 
  MdMoreVert, MdChevronLeft, MdChevronRight, MdClose
} from 'react-icons/md';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';
import { ClipLoader } from 'react-spinners';
import Pagination from '../components/Pagination';

export default function Staff() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { params, searchParams, updateFilters, getFilterParam } = useStaffFilter();
  const { data: staffMembers, totalPages, totalElements, currentPage, loading } = useSelector((state) => state.staff);
  const { items: roles } = useSelector((state) => state.roles);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', roleId: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchStaff(params));
    dispatch(fetchRoles());
  }, [dispatch, params]);

  const handleOpenCreate = () => {
    setFormData({ name: '', email: '', phone: '', roleId: '' });
    setIsDrawerOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.roleId) {
      toast.error('Vui lòng điền đầy đủ thông tin!');
      return;
    }
    
    setIsSubmitting(true);
    const result = await dispatch(createStaff(formData));
    setIsSubmitting(false);

    if (createStaff.fulfilled.match(result)) {
      toast.success('Thêm nhân viên thành công. Email kích hoạt đã được gửi!');
      setIsDrawerOpen(false);
      dispatch(fetchStaff(params));
    } else {
      toast.error(result.payload || 'Thao tác thất bại!');
    }
  };

  const handleSearch = (e) => {
    if (e.key === "Enter") {
      updateFilters({ search: e.target.value });
    }
  };

  const roleTypes = {
    'ADMIN': 'primary',
    'MANAGER': 'secondary',
    'STAFF': 'surface'
  };
  return (
    <div className="flex flex-col h-full relative pb-20 max-w-[1600px] mx-auto lg:px-4">
      
      {/* Header Section */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 mt-4">
        <div>
          <h2 className="text-3xl md:text-4xl font-black tracking-tight text-on-surface mb-2">Quản lý Nhân sự</h2>
          <p className="text-on-surface-variant font-medium text-sm">Quản lý quyền, theo dõi hoạt động và cấu hình vai trò quản trị.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" icon={<MdLayers />} className="border-outline-variant hover:border-outline-variant">
            Thao tác nhóm <MdKeyboardArrowDown className="inline ml-1" />
          </Button>
          <Button icon={<MdAdd />} size="lg" onClick={handleOpenCreate}>Thêm Nhân viên</Button>
        </div>
      </section>

      {/* Sticky Filter Bar */}
      <section className="sticky top-[64px] z-30 bg-[#080e1a]/80 backdrop-blur-xl py-4 mb-6 -mx-8 px-8 border-b border-transparent shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)]">
        <div className="bg-surface-container-low p-3 md:p-4 rounded-2xl flex flex-wrap items-center gap-4 border border-outline-variant shadow-lg">
          <div className="flex-1 min-w-[240px] relative">
            <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant size-5" />
            <input 
              id="staffSearchInput"
              className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-xl py-2.5 pl-10 pr-4 text-sm focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all outline-none text-on-surface placeholder:text-on-surface-variant/60" 
              placeholder="Lọc theo tên hoặc email..." 
              type="text" 
              defaultValue={getFilterParam('search') || getFilterParam('keyword') || ''}
              onKeyDown={handleSearch}
            />
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <select 
              className="bg-surface-container border border-transparent hover:border-outline-variant rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary/20 text-on-surface text-sm outline-none cursor-pointer min-w-[150px]"
              value={`${params.sortBy || 'createdAt'}-${params.sortDir || 'desc'}`}
              onChange={(e) => {
                const [sb, sd] = e.target.value.split('-');
                updateFilters({ sortBy: sb, sortDir: sd });
              }}
            >
              <option value="createdAt-desc">Mới nhất</option>
              <option value="createdAt-asc">Cũ nhất</option>
              <option value="name-asc">Tên (A-Z)</option>
              <option value="name-desc">Tên (Z-A)</option>
            </select>

            {(getFilterParam('search') || getFilterParam('keyword') || getFilterParam('sortBy') || getFilterParam('sortDir')) && (
              <button 
                onClick={() => {
                  const input = document.getElementById('staffSearchInput');
                  if (input) input.value = '';
                  updateFilters({ search: null, keyword: null, sortBy: null, sortDir: null, pageNumber: 1 });
                }} 
                className="px-4 py-2.5 bg-error/10 border border-error/20 text-error font-bold hover:bg-error/20 rounded-xl text-sm transition-colors whitespace-nowrap"
              >
                Xóa lọc
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Staff Table Canvas */}
      <section className="bg-surface-container-low rounded-[1.5rem] overflow-hidden shadow-xl border border-outline-variant mt-2">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-high border-b border-outline-variant">
                <th className="py-5 px-6 w-12">
                  <div className="w-5 h-5 rounded-[4px] border-2 border-outline-variant flex items-center justify-center cursor-pointer hover:border-primary transition-colors"></div>
                </th>
                <th className="py-5 px-4 text-[10px] font-black text-on-surface-variant uppercase tracking-widest">
                  Nhân viên
                </th>
                <th className="py-5 px-4 text-[10px] font-black text-on-surface-variant uppercase tracking-widest">Vai trò</th>
                <th className="py-5 px-4 text-[10px] font-black text-on-surface-variant uppercase tracking-widest text-center">Trạng thái</th>
                <th className="py-5 px-4 text-[10px] font-black text-on-surface-variant uppercase tracking-widest">Đăng nhập cuối</th>
                <th className="py-5 px-4 text-[10px] font-black text-on-surface-variant uppercase tracking-widest">Ngày tạo</th>
                <th className="py-5 px-6 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {staffMembers?.map((staff) => {
                const roleName = staff.roleName || 'Unknown';
                const sType = roleTypes[roleName] || 'surface';
                
                return (
                  <tr 
                    key={staff.id} 
                    onClick={() => navigate(`/staff/${staff.id}`)}
                    className="group hover:bg-white/[0.02] transition-colors cursor-pointer"
                  >
                    <td className="py-5 px-6" onClick={(e) => e.stopPropagation()}>
                      <div className="w-5 h-5 rounded-[4px] border-2 border-outline-variant group-hover:border-on-surface-variant flex items-center justify-center transition-colors"></div>
                    </td>
                    <td className="py-5 px-4">
                      <div className="flex items-center gap-4">
                        <img className="w-11 h-11 rounded-full object-cover border border-outline-variant shrink-0" src={staff.avatarUrl || `https://ui-avatars.com/api/?name=${staff.name}&background=random`} alt={staff.name} />
                        <div>
                          <p className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors">{staff.name}</p>
                          <p className="text-[11px] font-medium text-on-surface-variant mt-0.5">{staff.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-5 px-4">
                      <span className={`px-3 py-1.5 bg-${sType}/10 text-${sType === 'surface' ? 'on-surface' : sType} text-[10px] font-black uppercase tracking-widest rounded-md border border-${sType}/20`}>
                        {roleName}
                      </span>
                    </td>
                    <td className="py-5 px-4 text-center">
                      {staff.status === 'ACTIVE' ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                          <span className="text-[10px] font-black uppercase tracking-widest">Hoạt động</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-outline-variant/30 bg-surface-container-highest text-on-surface-variant">
                          <span className="w-2 h-2 rounded-full bg-outline-variant"></span>
                          <span className="text-[10px] font-black uppercase tracking-widest">Đã khóa</span>
                        </div>
                      )}
                    </td>
                    <td className="py-5 px-4">
                      <p className="text-xs font-bold text-on-surface">N/A</p>
                      <p className="text-[10px] font-medium text-on-surface-variant mt-0.5">qua Hệ thống</p>
                    </td>
                    <td className="py-5 px-4">
                      <p className="text-xs font-bold text-on-surface">{new Date(staff.createdAt).toLocaleDateString()}</p>
                    </td>
                    <td className="py-5 px-6 text-right">
                      <button className="opacity-0 group-hover:opacity-100 p-2 text-on-surface-variant hover:text-primary hover:bg-primary/10 rounded-lg transition-all">
                        <MdMoreVert size={20} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
      </section>

      <div className="mt-6">
        <Pagination
          pagination={{ pageNumber: currentPage, totalPages, totalElements }}
          searchParams={searchParams}
          updateFilters={updateFilters}
        />
      </div>

      {/* Right-side Drawer Form */}
      <div className={`fixed inset-0 z-[100] transition-all duration-500 flex justify-end ${isDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsDrawerOpen(false)}></div>
        
        <div className={`w-full max-w-lg bg-surface-container-low h-full flex flex-col shadow-[-12px_0_64px_-4px_rgba(0,0,0,0.6)] transform transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] relative z-10 ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          
          <div className="p-8 bg-surface-container/50 backdrop-blur-xl flex items-center justify-between border-b border-outline-variant">
            <div>
              <h2 className="text-2xl font-black text-on-surface tracking-tight">Thêm nhân viên mới</h2>
              <p className="text-xs font-medium text-on-surface-variant mt-1">Hệ thống sẽ gửi thông tin đăng nhập đến email này.</p>
            </div>
            <button onClick={() => setIsDrawerOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-bright text-on-surface-variant hover:text-on-surface transition-all border border-outline-variant">
              <MdClose size={20} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-8 space-y-6 hide-scrollbar">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary">Họ và Tên</label>
              <input 
                className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-primary/40 text-sm font-bold text-on-surface outline-none transition-all placeholder:text-outline/50" 
                placeholder="VD: Nguyen Van A" 
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary">Email</label>
              <input 
                className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-primary/40 text-sm font-bold text-on-surface outline-none transition-all placeholder:text-outline/50" 
                placeholder="VD: nv.a@luminous.com" 
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary">Số điện thoại</label>
              <input 
                className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-primary/40 text-sm font-bold text-on-surface outline-none transition-all placeholder:text-outline/50" 
                placeholder="VD: 0987654321" 
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary">Vai trò (Role)</label>
              <select 
                className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-primary/40 text-sm font-bold text-on-surface outline-none transition-all cursor-pointer appearance-none" 
                value={formData.roleId}
                onChange={(e) => setFormData({ ...formData, roleId: e.target.value })}
              >
                <option value="" disabled>-- Chọn vai trò --</option>
                {roles && roles.filter(r => r.name !== 'CUSTOMER').map(r => (
                  <option key={r.roleId} value={r.roleId}>{r.name}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="p-6 border-t border-outline-variant bg-surface-container/80 backdrop-blur-xl flex items-center gap-4">
            <button onClick={() => setIsDrawerOpen(false)} className="flex-1 bg-surface-container border border-outline-variant text-on-surface text-sm font-bold py-3.5 rounded-xl hover:bg-surface-bright transition-colors active:scale-95">
              Huỷ
            </button>
            <button 
              disabled={isSubmitting}
              onClick={handleSubmit} 
              className={`flex-1 bg-gradient-to-r from-primary to-secondary text-on-primary-fixed text-sm font-black py-3.5 rounded-xl shadow-xl shadow-primary/20 transition-transform ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:scale-[1.02] active:scale-95 border border-primary/30'}`}
            >
              {isSubmitting ? <ClipLoader size={20} color="#5c0036" className="mx-auto block" /> : 'Tạo mới & Gửi Email'}
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
