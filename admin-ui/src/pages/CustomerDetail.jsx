import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchCustomerById, toggleCustomerStatus, updateCustomerNotes 
} from '../store/slices/customerSlice';
import { 
  MdMail, MdCall, MdLocationOn, MdShoppingBag, MdChevronRight, 
  MdStar, MdEdit, MdBlock, MdDelete, MdVerified, MdPerson, MdStickyNote2,
  MdArrowBack
} from 'react-icons/md';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';
import { formatCurrency } from '../utils/formatUtils';

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { currentCustomer, loading } = useSelector(state => state.customers);
  const [adminNote, setAdminNote] = useState('');

  useEffect(() => {
    if (id) {
      dispatch(fetchCustomerById(id))
        .unwrap()
        .then((res) => setAdminNote(res.adminNotes || ''))
        .catch(err => {
           toast.error(err);
           navigate('/customers');
        });
    }
  }, [id, dispatch, navigate]);

  const handleToggleStatus = () => {
    dispatch(toggleCustomerStatus(id))
      .unwrap()
      .then(res => toast.success('Đã cập nhật trạng thái'))
      .catch(err => toast.error(err));
  };

  const handleSaveNote = () => {
    dispatch(updateCustomerNotes({ id, notes: adminNote }))
      .unwrap()
      .then(() => toast.success('Đã lưu ghi chú thành công'))
      .catch(err => toast.error(err));
  };

  if (loading || !currentCustomer) {
    return (
      <div className="flex justify-center items-center h-full">
         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const c = currentCustomer;
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="flex flex-col h-full relative space-y-10 pb-20">
      
      {/* Header Section */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <button onClick={() => navigate('/customers')} className="flex items-center gap-2 text-sm text-on-surface-variant hover:text-primary transition-colors">
            <MdArrowBack /> Trở về danh sách
          </button>
          
          <div className="flex items-center gap-4">
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-on-surface">{c.name}</h1>
            <span className={`px-3 py-1 rounded-md text-[10px] font-black tracking-widest uppercase flex items-center gap-1.5 border ${
              c.status === 'ACTIVE' 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                : 'bg-error/10 text-error border-error/20'
            }`}>
              <span className={`w-2 h-2 rounded-full shadow-lg ${
                c.status === 'ACTIVE' ? 'bg-emerald-400 shadow-[#34d399]' : 'bg-error shadow-error'
              }`}></span>
              {c.status === 'ACTIVE' ? 'Đang hoạt động' : 'Đã khóa'}
            </span>
          </div>
          <p className="text-on-surface-variant font-medium">Mã Khách Hàng: <strong className="text-on-surface bg-surface-container px-2 py-0.5 rounded text-xs ml-1 mr-2">#{c.id}</strong> • Tham gia từ {formatDate(c.createdAt)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className={c.status === 'ACTIVE' ? "border-warning/30 text-warning hover:bg-warning/10" : "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"} icon={<MdBlock />} onClick={handleToggleStatus}>
            {c.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa'}
          </Button>
        </div>
      </section>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Profile and Detailed History */}
        <div className="xl:col-span-8 space-y-8">
          
          {/* Profile Card */}
          <section className="bg-surface-container-low rounded-[1.5rem] p-8 md:p-10 relative overflow-hidden group border border-[var(--color-surface-container-highest)] shadow-xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/10 to-secondary/10 blur-[80px] group-hover:scale-125 transition-transform duration-1000"></div>
            <div className="flex flex-col md:flex-row gap-8 items-center md:items-start relative z-10">
              <div className="relative shrink-0">
                <img className="w-32 h-32 md:w-40 md:h-40 rounded-2xl object-cover shadow-2xl border-4 border-surface" src={c.avatarUrl || `https://ui-avatars.com/api/?name=${c.name}&background=random`} alt={c.name} />
                {c.isVip && (
                  <div className="absolute -bottom-3 -right-3 bg-gradient-to-br from-primary to-secondary text-on-primary-fixed p-2 rounded-xl shadow-[0_4px_15px_#ff87bc50]">
                    <MdVerified className="text-xl" />
                  </div>
                )}
              </div>
              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-6">
                  {c.isVip && (
                    <span className="px-3 py-1 bg-gradient-to-r from-primary/20 to-secondary/20 border border-primary/30 text-primary rounded-lg text-[10px] font-black uppercase tracking-widest shadow-inner">Thành viên VIP</span>
                  )}
                  <span className="px-3 py-1 bg-surface-container border border-outline-variant text-on-surface-variant rounded-lg text-[10px] font-black uppercase tracking-widest">{c.totalOrders > 0 ? 'Khách hàng cũ' : 'Khách hàng mới'}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-8 text-sm">
                  <div className="flex items-center justify-center md:justify-start gap-3">
                    <MdMail className="text-on-surface-variant text-lg" />
                    <span className="font-medium">{c.email}</span>
                  </div>
                  <div className="flex items-center justify-center md:justify-start gap-3">
                    <MdCall className="text-on-surface-variant text-lg" />
                    <span className="font-medium">{c.phone || 'Không có số ĐT'}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Order History Table */}
          <section className="bg-surface-container-low rounded-[1.5rem] overflow-hidden border border-[var(--color-surface-container-highest)] shadow-xl">
            <div className="p-6 md:p-8 flex items-center justify-between border-b border-[var(--color-surface-container-highest)] bg-surface-container">
              <h3 className="text-lg font-bold flex items-center gap-3">
                <MdShoppingBag className="text-secondary size-6" />
                Lịch sử Mua hàng
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-surface-container-high border-y border-[var(--color-surface-container-highest)]">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant w-1/4">Mã đơn</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Ngày</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Tổng</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Trạng thái</th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-surface-container-highest)]">
                  {c.recentOrders && c.recentOrders.length > 0 ? c.recentOrders.map(order => (
                    <tr key={order.id} className="hover:bg-white/[0.02] transition-colors group cursor-pointer" onClick={() => navigate(`/orders/${order.id}`)}>
                      <td className="px-6 py-5 text-sm font-bold tracking-wide text-on-surface">#{order.id}</td>
                      <td className="px-6 py-5 text-sm font-medium text-on-surface-variant">{order.date}</td>
                      <td className="px-6 py-5 text-sm font-bold text-on-surface">{formatCurrency(order.amount)}</td>
                      <td className="px-6 py-5">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest border ${
                          order.status === 'DELIVERED' || order.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                          order.status === 'PROCESSING' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                          order.status === 'CANCELLED' ? 'bg-error/10 text-error border-error/20' : 
                          'bg-primary/10 text-primary border-primary/20'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <MdChevronRight className="text-on-surface-variant group-hover:text-primary transition-colors text-xl inline" />
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="5" className="p-8 text-center text-on-surface-variant">Khách hàng chưa có đơn hàng nào.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Reviews Section */}
          <section className="bg-surface-container-low rounded-[1.5rem] p-6 md:p-8 border border-[var(--color-surface-container-highest)] shadow-xl opacity-60 pointer-events-none">
            <h3 className="text-lg font-bold mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                 <MdStar className="text-amber-400 size-6" />
                 Đánh giá Gần đây
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-on-surface-variant bg-surface-container-highest px-3 py-1 rounded-full">Sắp ra mắt</span>
            </h3>
            <div className="space-y-6">
              <div className="p-5 rounded-xl bg-surface-container-high/50 border border-[var(--color-surface-container-highest)] hover:border-primary/20 transition-all">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="flex text-amber-400 mb-1.5">
                      <MdStar className="size-4" />
                      <MdStar className="size-4" />
                      <MdStar className="size-4" />
                      <MdStar className="size-4" />
                      <MdStar className="size-4" />
                    </div>
                    <span className="text-xs font-black uppercase tracking-widest text-on-surface">Premium Leather Bag</span>
                  </div>
                  <span className="text-[10px] text-on-surface-variant">2 days ago</span>
                </div>
                <p className="text-sm text-on-surface-variant leading-relaxed italic">"The quality surpassed my expectations. The executive-level service was also incredibly helpful during the selection process."</p>
              </div>
              <div className="p-5 rounded-xl bg-surface-container-high/50 border border-[var(--color-surface-container-highest)] hover:border-primary/20 transition-all">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="flex text-amber-400 mb-1.5">
                      <MdStar className="size-4" />
                      <MdStar className="size-4" />
                      <MdStar className="size-4" />
                      <MdStar className="size-4" />
                      <MdStar className="size-4 opacity-30" />
                    </div>
                    <span className="text-xs font-black uppercase tracking-widest text-on-surface">Wireless Desk Charger</span>
                  </div>
                  <span className="text-[10px] text-on-surface-variant">1 month ago</span>
                </div>
                <p className="text-sm text-on-surface-variant leading-relaxed">"Great product, works exactly as advertised. Fast shipping to Kentucky."</p>
              </div>
            </div>
          </section>

        </div>

        {/* RIGHT COLUMN: Quick Stats and Logs */}
        <div className="xl:col-span-4 space-y-8">
          
          {/* Sticky Summary Card */}
          <div className="xl:sticky xl:top-24 space-y-8">
            <section className="bg-surface-container-low rounded-[1.5rem] overflow-hidden shadow-2xl border border-[var(--color-surface-container-highest)]">
              <div className="bg-gradient-to-br from-primary to-secondary p-8 text-on-primary-fixed relative overflow-hidden">
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
                <p className="text-[10px] font-black uppercase tracking-widest opacity-80 mb-1.5 mix-blend-multiply">Tổng Chi Tiêu</p>
                <h2 className="text-4xl font-black tracking-tighter mix-blend-color-burn">{formatCurrency(c.totalSpent || 0)}</h2>
                <div className="mt-8 grid grid-cols-2 gap-6 relative z-10">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-70 mb-1 mix-blend-multiply">Số đơn hàng</p>
                    <p className="text-xl font-bold">{c.totalOrders}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-70 mb-1 mix-blend-multiply">Giá trị TB đơn</p>
                    <p className="text-xl font-bold">{formatCurrency(c.avgOrderValue || 0)}</p>
                  </div>
                </div>
              </div>
              <div className="p-6 md:p-8 bg-surface-container-low">
                <div className="flex items-center justify-between mb-5">
                  <span className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">Đơn hàng gần nhất</span>
                  <span className="text-sm font-black text-on-surface tracking-wide">
                    {c.recentOrders && c.recentOrders.length > 0 ? c.recentOrders[0].date : 'Chưa có'}
                  </span>
                </div>
                {c.isVip && (
                  <div className="flex items-center justify-between">
                     <span className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">Hạng</span>
                     <span className="text-xs font-black uppercase tracking-widest text-[#ad89ff] bg-[#ad89ff]/10 px-3 py-1.5 rounded-lg border border-[#ad89ff]/20">Diamond VIP</span>
                  </div>
                )}
              </div>
            </section>

            {/* Loyalty Info */}
            <section className="bg-surface-container-low rounded-[1.5rem] p-6 md:p-8 border border-[var(--color-surface-container-highest)]">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary border border-secondary/20 shadow-inner">
                  <MdStar size={28} />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant mb-1">Trạng thái Khách thiết</p>
                  <p className="text-xl font-black text-on-surface tracking-tight">{c.isVip ? 'VIP Platinum' : 'Cơ bản'}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="bg-surface-container p-5 rounded-[1.25rem] border border-[var(--color-surface-container-highest)]">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Điểm thưởng</span>
                    <span className="text-xl font-black text-secondary">{c.rewardPoints} Pts</span>
                  </div>
                  <div className="w-full bg-surface-container-highest flex h-2 rounded-full overflow-hidden mb-3">
                    <div className="bg-gradient-to-r from-secondary/50 to-secondary h-full" style={{ width: `${Math.min((c.rewardPoints / 1000) * 100, 100)}%` }}></div>
                  </div>
                  <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Tổng điểm đã tích lũy</p>
                </div>
              </div>
            </section>

            {/* Admin Notes Section */}
            <section className="bg-surface-container-low rounded-[1.5rem] p-6 md:p-8 border border-[var(--color-surface-container-highest)]">
              <h3 className="text-xs font-black uppercase tracking-widest text-on-surface-variant mb-5 flex items-center gap-2">
                <MdStickyNote2 size={16} /> Ghi chú Nội bộ
              </h3>
              <div className="relative">
                <textarea 
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  className="w-full bg-surface-container border border-transparent hover:border-outline-variant rounded-xl text-sm p-4 h-32 focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all outline-none placeholder:text-outline-variant/60 text-on-surface resize-none" 
                  placeholder="Thêm ghi chú về khách hàng này..."
                />
                <div className="mt-4 flex justify-end">
                  <Button size="sm" onClick={handleSaveNote}>Lưu Ghi chú</Button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
