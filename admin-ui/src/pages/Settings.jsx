import React from 'react';
import { 
  MdPersonOutline, MdLockOpen, MdStorefront, MdPalette,
  MdEdit, MdPhotoCamera, MdVibration, MdCheckCircle, MdSave
} from 'react-icons/md';

export default function Settings() {
  return (
    <div className="flex flex-col h-full relative space-y-10 pb-20 max-w-[1200px] mx-auto xl:px-8">
      
      {/* Header Section */}
      <div className="mb-2 mt-6 px-4">
        <h2 className="text-3xl md:text-4xl font-extrabold text-on-surface tracking-tight mb-2">Cài đặt Tài khoản</h2>
        <p className="text-on-surface-variant font-medium">Quản lý hồ sơ cá nhân và tùy chọn không gian làm việc.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 px-4">
        
        {/* Sidebar Navigation (Contextual) left */}
        <div className="lg:col-span-4 space-y-4">
          <button className="w-full flex items-center gap-3 px-5 py-4 rounded-xl bg-surface-container-highest text-primary font-bold shadow-lg shadow-black/20 border border-outline-variant transition-all">
            <MdPersonOutline className="text-xl" />
            <span>Chi tiết Hồ sơ</span>
          </button>
          <button className="w-full flex items-center gap-3 px-5 py-4 rounded-xl text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors border border-transparent">
            <MdLockOpen className="text-xl" />
            <span>Bảo mật &amp; Quyền riêng tư</span>
          </button>
          <button className="w-full flex items-center gap-3 px-5 py-4 rounded-xl text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors border border-transparent">
            <MdStorefront className="text-xl" />
            <span>Tùy chọn Cửa hàng</span>
          </button>
          <button className="w-full flex items-center gap-3 px-5 py-4 rounded-xl text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors border border-transparent">
            <MdPalette className="text-xl" />
            <span>Giao diện</span>
          </button>
          
          <div className="pt-8">
            <div className="bg-gradient-to-br from-primary/10 to-secondary/10 p-6 rounded-2xl border border-primary/20 shadow-lg">
              <p className="text-xs font-black uppercase tracking-widest text-primary mb-2">Gói Pro</p>
              <p className="text-sm text-on-surface-variant font-medium leading-relaxed">Ngày thanh toán tiếp theo là 24 tháng 10, 2026.</p>
              <button className="mt-4 text-xs font-bold text-on-surface hover:text-primary transition-colors underline underline-offset-4">Quản lý Gói cước</button>
            </div>
          </div>
        </div>

        {/* Forms Sections right */}
        <div className="lg:col-span-8 space-y-8 pb-10">
          
          {/* Section: Profile */}
          <section className="bg-surface-container p-6 md:p-8 rounded-[1.5rem] shadow-xl border border-outline-variant">
            <div className="flex justify-between items-start mb-8 border-b border-outline-variant pb-6">
              <div>
                <h3 className="text-xl font-bold text-on-surface">Hồ sơ cá nhân</h3>
                <p className="text-sm text-on-surface-variant mt-1">Thông tin này sẽ được hiển thị trên nhật ký nội bộ.</p>
              </div>
              <button className="w-12 h-12 bg-surface-container-highest rounded-full flex items-center justify-center text-primary hover:bg-surface-bright transition-colors shadow-lg">
                <MdEdit size={20} />
              </button>
            </div>
            
            <div className="flex flex-col xl:flex-row gap-8 items-center xl:items-start mb-8">
              <div className="relative group shrink-0">
                <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl overflow-hidden ring-4 ring-surface-container-low shadow-2xl">
                  <img className="w-full h-full object-cover" src="https://i.pravatar.cc/300?img=33" />
                </div>
                <button className="absolute -bottom-2 -right-2 bg-gradient-to-br from-primary to-secondary text-on-primary-fixed p-2.5 rounded-xl shadow-lg hover:scale-110 transition-transform">
                  <MdPhotoCamera size={20} />
                </button>
              </div>
              
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest px-1">Họ và Tên</label>
                  <input className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant rounded-xl p-3.5 text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all outline-none" type="text" defaultValue="Alexander Sterling" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest px-1">Vai trò quản trị</label>
                  <input className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant rounded-xl p-3.5 text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all outline-none" type="text" defaultValue="Senior Administrator" />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest px-1">Địa chỉ Email</label>
                  <input className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant rounded-xl p-3.5 text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all outline-none" type="email" defaultValue="alex.sterling@prism.exec" />
                </div>
              </div>
            </div>
          </section>

          {/* Section: Security */}
          <section className="bg-surface-container p-6 md:p-8 rounded-[1.5rem] shadow-xl border border-outline-variant">
            <h3 className="text-xl font-bold text-on-surface mb-2">Mật khẩu &amp; Bảo mật</h3>
            <p className="text-sm text-on-surface-variant mb-8 border-b border-outline-variant pb-6">Bảo mật tài khoản của bạn với xác thực đa yếu tố.</p>
            
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest px-1">Mật khẩu hiện tại</label>
                  <input className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant rounded-xl p-3.5 text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all outline-none text-xl" type="password" defaultValue="••••••••••••" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest px-1">Mật khẩu mới</label>
                  <input className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant rounded-xl p-3.5 text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all outline-none" placeholder="Tối thiểu 12 ký tự" type="password" />
                </div>
              </div>
              
              <div className="flex items-center justify-between p-5 bg-surface-container-low border border-outline-variant rounded-xl hover:border-outline-variant transition-colors">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary ring-2 ring-primary/20">
                    <MdVibration size={24} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-on-surface mb-0.5">Xác thực Hai yếu tố</p>
                    <p className="text-[10px] font-medium text-on-surface-variant">Đề xuất cho các tài khoản có đặc quyền cao.</p>
                  </div>
                </div>
                {/* Custom Toggle Switch */}
                <div className="w-12 h-6 bg-primary relative rounded-full cursor-pointer transition-colors shadow-inner">
                  <div className="absolute right-1 top-1 w-4 h-4 bg-[#5c0036] rounded-full shadow-md"></div>
                </div>
              </div>
            </div>
          </section>

          {/* Section: Store Settings */}
          <section className="bg-surface-container p-6 md:p-8 rounded-[1.5rem] shadow-xl border border-outline-variant">
            <h3 className="text-xl font-bold text-on-surface mb-2">Quản lý Cửa hàng</h3>
            <p className="text-sm text-on-surface-variant mb-8 border-b border-outline-variant pb-6">Cài đặt khu vực và chức năng cho cửa hàng.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest px-1">Tên cửa hàng</label>
                <input className="w-full bg-surface-container-low border border-transparent hover:border-outline-variant rounded-xl p-3.5 text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all outline-none" type="text" defaultValue="Prism High-End Boutique" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest px-1">Tiền tệ cơ sở</label>
                <select className="w-full bg-surface-container-low border border-transparent rounded-xl p-3.5 text-sm font-semibold text-on-surface focus:ring-2 focus:ring-primary/20 transition-all outline-none cursor-pointer appearance-none">
                  <option defaultValue="USD">USD ($)</option>
                  <option>EUR (€)</option>
                  <option>GBP (£)</option>
                  <option>JPY (¥)</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest px-1">Múi giờ</label>
                <select className="w-full bg-surface-container-low border border-transparent rounded-xl p-3.5 text-sm font-semibold text-on-surface focus:ring-2 focus:ring-primary/20 transition-all outline-none cursor-pointer appearance-none">
                  <option defaultValue="EST">(GMT-05:00) Eastern Time</option>
                  <option>(GMT+00:00) UTC</option>
                  <option>(GMT+01:00) Central European</option>
                </select>
              </div>
            </div>
          </section>

          {/* Section: Theme Settings */}
          <section className="bg-surface-container p-6 md:p-8 rounded-[1.5rem] shadow-xl border border-outline-variant mb-10">
            <h3 className="text-xl font-bold text-on-surface mb-2">Giao diện người dùng</h3>
            <p className="text-sm text-on-surface-variant mb-8 border-b border-outline-variant pb-6">Chọn thẩm mỹ không gian làm việc ưa thích của bạn.</p>
            
            <div className="grid grid-cols-2 gap-6">
              {/* Light Theme Option */}
              <label className="cursor-pointer group relative">
                <input className="peer sr-only" name="theme" type="radio" value="light" />
                <div className="bg-surface-container-low border-2 border-transparent p-5 rounded-2xl peer-checked:border-primary peer-checked:bg-primary/5 transition-all shadow-md">
                  <div className="h-24 bg-slate-100 rounded-xl mb-4 overflow-hidden border border-slate-200">
                    <div className="flex h-full">
                      <div className="w-1/4 bg-slate-200"></div>
                      <div className="w-3/4 p-3 space-y-2">
                        <div className="h-2 w-full bg-slate-300 rounded-sm"></div>
                        <div className="h-2 w-2/3 bg-slate-300 rounded-sm"></div>
                        <div className="h-8 w-full mt-2 bg-slate-200 rounded-md"></div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-on-surface-variant group-hover:text-on-surface transition-colors">Sáng</span>
                    <MdCheckCircle className="text-xl opacity-0 peer-checked:opacity-100 text-primary transition-opacity" />
                  </div>
                </div>
              </label>

              {/* Dark Theme Option */}
              <label className="cursor-pointer group relative">
                <input className="peer sr-only" name="theme" type="radio" value="dark" defaultChecked />
                <div className="bg-surface-container-low border-2 border-transparent p-5 rounded-2xl peer-checked:border-primary peer-checked:bg-primary/5 transition-all shadow-md">
                  <div className="h-24 bg-[#080e1a] rounded-xl mb-4 overflow-hidden border border-outline-variant">
                    <div className="flex h-full">
                      <div className="w-1/4 bg-[#0d1320]"></div>
                      <div className="w-3/4 p-3 space-y-2">
                        <div className="h-2 w-full bg-[#1d2636] rounded-sm"></div>
                        <div className="h-2 w-2/3 bg-[#1d2636] rounded-sm"></div>
                        <div className="h-8 w-full mt-2 bg-surface-container-high rounded-md"></div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-on-surface">Tối</span>
                    <MdCheckCircle className="text-xl opacity-0 peer-checked:opacity-100 text-primary transition-opacity" />
                  </div>
                </div>
              </label>
            </div>
          </section>

          {/* Footer Actions */}
          <div className="sticky bottom-8 z-20 flex justify-end gap-4 p-4 md:-mx-4 bg-surface/80 backdrop-blur-xl border-t border-outline-variant rounded-t-3xl">
            <button className="px-6 md:px-8 py-3 rounded-xl bg-surface-container text-on-surface font-bold hover:bg-surface-bright transition-all text-sm md:text-base border border-outline-variant">
                Huỷ thay đổi
            </button>
            <button className="px-6 md:px-10 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-on-primary-fixed font-black shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 text-sm md:text-base border border-primary/30">
                <MdSave size={20} />
                <span className="hidden sm:inline">Lưu cấu hình</span>
                <span className="sm:hidden">Lưu</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
