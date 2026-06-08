import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCoupons, createCoupon, toggleCouponStatus } from '../store/slices/couponSlice';
import toast from 'react-hot-toast';
import { 
  MdEditNote, MdAutorenew, MdConfirmationNumber, MdContentCopy, 
  MdLocalOffer, MdEvent, MdLocalShipping, MdLoyalty, 
  MdMoreVert, MdFilterList, MdDownload, MdBlock, MdBolt 
} from 'react-icons/md';
import { useForm as useRHForm } from 'react-hook-form';
import { Menu, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import useCouponFilter from '../hooks/useCouponFilter';
import Pagination from '../components/Pagination';
import { formatCurrency } from '../utils/formatUtils';

export default function Coupons() {
  const dispatch = useDispatch();
  const { items: coupons, currentPage, totalPages, totalElements, lastPage, loading } = useSelector(state => state.coupons);
  const { params, searchParams, updateFilters } = useCouponFilter();

  const { register, handleSubmit, reset, formState: { errors } } = useRHForm({
    defaultValues: {
      code: '',
      discountType: 'PERCENT',
      discountValue: '',
      minOrderValue: '',
      maxDiscount: '',
      expiry: '',
      maxUses: ''
    }
  });

  useEffect(() => {
    dispatch(fetchCoupons(params));
  }, [dispatch, params]);

  const generateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let newCode = 'PRISM-';
    for (let i = 0; i < 8; i++) {
        newCode += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    reset(formValues => ({ ...formValues, code: newCode }));
    toast('Đã tạo mã ngẫu nhiên', { icon: '🎲' });
  };

  const onSubmit = async (data) => {
    if(!data.code || !data.discountValue) {
      toast.error('Vui lòng điền đủ Mã giảm giá và Giá trị giảm');
      return;
    }

    const payload = {
      code: data.code,
      discountType: data.discountType,
      discountValue: parseFloat(data.discountValue),
      minOrderValue: data.minOrderValue ? parseFloat(data.minOrderValue) : null,
      maxDiscount: data.maxDiscount ? parseFloat(data.maxDiscount) : null,
      usageLimit: data.maxUses ? parseInt(data.maxUses, 10) : null,
      endDate: data.expiry ? new Date(data.expiry).toISOString() : null,
      active: true
    };

    const result = await dispatch(createCoupon(payload));
    if (createCoupon.fulfilled.match(result)) {
      toast.success('Đã tạo chiến dịch giảm giá!');
      reset();
    } else {
      toast.error(result.payload || 'Lỗi khi tạo mã giảm giá');
    }
  };

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    toast.success('Đã copy mã: ' + code);
  };

  const handleToggle = (id) => {
    dispatch(toggleCouponStatus(id));
  };

  const isExpired = (endDateStr) => {
    if (!endDateStr) return false;
    return new Date(endDateStr) < new Date();
  };

  const getCouponStatusInfo = (coupon) => {
    if (!coupon.active) return { label: 'Đã dừng', color: 'outline-variant' };
    if (isExpired(coupon.endDate)) return { label: 'Hết hạn', color: 'error' };
    return { label: 'Hoạt động', color: 'primary' };
  };

  return (
    <div className="flex flex-col h-full relative space-y-10 lg:px-4">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-3xl md:text-4xl font-black text-on-surface tracking-tight mb-2">Quản lý Khuyến mãi</h2>
          <p className="text-on-surface-variant max-w-xl">Quản lý hệ sinh thái khuyến mãi của bạn với độ chính xác cao. Theo dõi, chỉnh sửa và khởi chạy các chiến lược giảm giá tác động cao.</p>
        </div>
        <button 
          onClick={handleSubmit(onSubmit)}
          disabled={loading}
          className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-primary to-secondary text-on-primary-fixed font-black rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-transform shadow-[0_8px_25px_-5px_var(--color-primary)] shadow-primary/20 disabled:opacity-50"
        >
          <MdConfirmationNumber size={20} />
          Khởi chạy
        </button>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-10">
        
        {/* Left Column: Form & Active Highlight */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-surface-container p-6 md:p-8 rounded-[1.5rem] shadow-xl border border-outline-variant">
            <h3 className="text-xl font-bold text-on-surface mb-6 flex items-center gap-2">
              <MdEditNote className="text-primary size-6" /> Tạo chiến dịch mới
            </h3>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">Mã giảm giá *</label>
                <div className="relative">
                  <input 
                    {...register("code", { required: true })}
                    className="w-full bg-surface-container-low border border-transparent rounded-xl py-3 px-4 text-on-surface font-mono font-bold focus:border-primary/50 focus:ring-2 focus:ring-primary/30 outline-none transition-all uppercase" 
                    type="text"
                    placeholder="SUMMER-SALE"
                  />
                  <button 
                    type="button" 
                    onClick={generateCode}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-primary hover:text-secondary transition-colors"
                  >
                    <MdAutorenew size={20} />
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">Loại</label>
                  <select 
                    {...register("discountType")}
                    className="w-full bg-surface-container-low border border-transparent rounded-xl py-3 px-4 text-sm font-bold text-on-surface focus:border-primary/50 focus:ring-2 focus:ring-primary/30 outline-none appearance-none cursor-pointer"
                  >
                    <option value="PERCENT">Phần trăm (%)</option>
                    <option value="FIXED">Giá trị cố định (VND)</option>
                    <option value="FREE_SHIPPING">Miễn phí Vận chuyển</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">Giá trị *</label>
                  <input 
                    {...register("discountValue", { required: true })}
                    className="w-full bg-surface-container-low border border-transparent rounded-xl py-3 px-4 text-sm font-bold text-on-surface focus:border-primary/50 focus:ring-2 focus:ring-primary/30 outline-none transition-all" 
                    type="number" step="0.01" placeholder="e.g. 25"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">Đơn tối thiểu</label>
                  <input 
                    {...register("minOrderValue")}
                    className="w-full bg-surface-container-low border border-transparent rounded-xl py-3 px-4 text-sm font-bold text-on-surface focus:border-primary/50 focus:ring-2 focus:ring-primary/30 outline-none transition-all" 
                    type="number" step="0.01" placeholder="0.0"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">Giảm tối đa</label>
                  <input 
                    {...register("maxDiscount")}
                    className="w-full bg-surface-container-low border border-transparent rounded-xl py-3 px-4 text-sm font-bold text-on-surface focus:border-primary/50 focus:ring-2 focus:ring-primary/30 outline-none transition-all" 
                    type="number" step="0.01" placeholder="No limit"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">Ngày hết hạn</label>
                <input 
                  {...register("expiry")}
                  className="w-full bg-surface-container-low border border-transparent rounded-xl py-3 px-4 text-sm font-bold text-on-surface focus:border-primary/50 focus:ring-2 focus:ring-primary/30 outline-none transition-all" 
                  type="date"
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">Số lần dùng tối đa</label>
                <input 
                  {...register("maxUses")}
                  className="w-full bg-surface-container-low border border-transparent rounded-xl py-3 px-4 text-sm font-bold text-on-surface focus:border-primary/50 focus:ring-2 focus:ring-primary/30 outline-none transition-all" 
                  placeholder="Không giới hạn" type="number"
                />
              </div>
            </form>
          </div>

        </div>

        {/* Right Column: Listing */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-bold text-on-surface flex items-center gap-2">
              Chiến dịch hiện tại <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full">{coupons.length}</span>
            </h3>
            <div className="flex gap-2">
              <button className="p-2 rounded-xl bg-surface-container hover:bg-surface-container-highest text-on-surface-variant border border-outline-variant transition-colors"><MdFilterList size={20} /></button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {coupons.map(coupon => {
              const status = getCouponStatusInfo(coupon);
              const isDanger = status.color === 'error' || status.color === 'outline-variant';
              const Icon = coupon.discountType === 'FREE_SHIPPING' ? MdLocalShipping : (coupon.discountType === 'PERCENT' ? MdLocalOffer : MdLoyalty);
              
              const usedCount = coupon.usedCount || 0;
              const limitStr = coupon.usageLimit ? coupon.usageLimit : '∞';

              return (
                <div key={coupon.couponId} className={`group bg-surface-container hover:bg-surface-container-highest p-6 rounded-[1.5rem] transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden border border-transparent hover:border-outline-variant ${isDanger ? 'opacity-60 grayscale-[0.5]' : ''}`}>
                  <div className={`absolute inset-y-0 left-0 w-1.5 bg-${status.color} group-hover:w-2 transition-all`}></div>
                  <div className="flex items-center gap-5 ml-2">
                    <div className={`bg-surface-container-low h-14 w-14 rounded-xl flex items-center justify-center border border-${status.color}/20 shadow-inner block shrink-0`}>
                       {isDanger && status.label === 'Paused' ? <MdBlock className={`text-${status.color} size-7`} /> : <Icon className={`text-${status.color} size-7`} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h4 className={`text-lg font-mono font-bold tracking-tight ${isDanger ? 'text-on-surface-variant line-through' : 'text-on-surface'}`}>{coupon.code}</h4>
                        
                        {status.label !== 'Hoạt động' && (
                           <span className={`text-[9px] font-black bg-${status.color}/20 text-${status.color} px-2 py-0.5 rounded uppercase tracking-widest border border-${status.color}/20`}>
                             {status.label}
                           </span>
                        )}

                        {status.label === 'Hoạt động' && (
                           <button onClick={() => copyCode(coupon.code)} className="text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1 text-[10px] uppercase font-bold bg-surface-container-highest px-2 py-1 rounded-md border border-outline-variant whitespace-nowrap">
                            <MdContentCopy /> Chép
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-4 text-[11px] uppercase tracking-widest text-on-surface-variant font-bold">
                        <span className={`flex items-center gap-1 ${!isDanger ? 'text-' + status.color : ''}`}>
                          <Icon size={14} /> 
                          {coupon.discountType === 'PERCENT' && `Giảm ${coupon.discountValue}%`}
                          {coupon.discountType === 'FIXED' && `Giảm ${formatCurrency(coupon.discountValue)}`}
                          {coupon.discountType === 'FREE_SHIPPING' && `Miễn phí VC (Tối đa ${formatCurrency(coupon.discountValue)})`}
                        </span>
                        <span className="flex items-center gap-1">
                          <MdEvent size={14} /> 
                          {coupon.endDate ? `Hết hạn ${new Date(coupon.endDate).toLocaleDateString()}` : 'Không thời hạn'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-baseline justify-between md:justify-end gap-8 ml-2 md:ml-0 overflow-visible relative">
                    <div className="text-right whitespace-nowrap hidden sm:block">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1">Đã dùng</p>
                      <p className={`text-lg font-black ${isDanger ? 'text-on-surface-variant' : 'text-on-surface'}`}>
                        {usedCount} / <span className={limitStr === '∞' ? 'text-xl font-serif font-black' : 'font-medium text-on-surface-variant'}>{limitStr}</span>
                      </p>
                    </div>
                    
                    {/* Menu Actions */}
                    <Menu as="div" className="relative shrink-0">
                      <Menu.Button className="p-2 text-on-surface-variant hover:text-on-surface hover:bg-white/5 rounded-lg transition-colors">
                        <MdMoreVert size={20} />
                      </Menu.Button>
                      <Transition
                        as={Fragment}
                        enter="transition ease-out duration-100"
                        enterFrom="transform opacity-0 scale-95"
                        enterTo="transform opacity-100 scale-100"
                        leave="transition ease-in duration-75"
                        leaveFrom="transform opacity-100 scale-100"
                        leaveTo="transform opacity-0 scale-95"
                      >
                        <Menu.Items className="absolute right-0 mt-2 w-48 origin-top-right rounded-xl bg-surface-container-highest border border-outline-variant shadow-2xl focus:outline-none z-50 overflow-hidden">
                          <div className="py-1">
                            {status.label !== 'Hết hạn' && (
                               <Menu.Item>
                                {({ active }) => (
                                  <button
                                    onClick={() => handleToggle(coupon.couponId)}
                                    className={`${active ? 'bg-white/5 text-on-surface' : 'text-on-surface-variant'} flex w-full items-center px-4 py-3 text-sm font-bold transition-colors`}
                                  >
                                    <MdBlock className="mr-3 size-5 text-error" />
                                    {coupon.active ? 'Tạm dừng chiến dịch' : 'Tiếp tục chiến dịch'}
                                  </button>
                                )}
                              </Menu.Item>
                            )}
                          </div>
                        </Menu.Items>
                      </Transition>
                    </Menu>

                  </div>
                </div>
              );
            })}

            {coupons.length === 0 && !loading && (
              <div className="text-center py-20 text-on-surface-variant bg-surface-container/50 rounded-3xl border border-outline-variant border-dashed">
                <MdLocalOffer size={48} className="mx-auto mb-4 opacity-50" />
                <p className="font-bold text-lg">Chưa có mã giảm giá nào</p>
                <p className="text-sm mt-1">Hãy tạo chiến dịch đầu tiên của bạn ở form bên trái.</p>
              </div>
            )}
            
          </div>
          <div className="mt-6">
            <Pagination
              pagination={{ pageNumber: currentPage, totalPages, totalElements, lastPage }}
              searchParams={searchParams}
              updateFilters={updateFilters}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
