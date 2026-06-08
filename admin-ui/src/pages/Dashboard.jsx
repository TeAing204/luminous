import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MdCalendarToday, MdDownload, MdPayments, MdShoppingBag, MdGroupAdd, MdInsights, MdTrendingUp, MdTrendingDown, MdAdd, MdMoreHoriz, MdRefresh, MdPrint, MdAutoAwesome } from 'react-icons/md';
import Button from '../components/ui/Button';
import { formatCurrency } from '../utils/formatUtils';
import { fetchDashboardSummary, setFilter, DATE_PRESETS, getPresetRange, fetchAiInsight } from '../store/slices/dashboardSlice';
import PrintReportModal from '../components/report/PrintReportModal';

// ── Skeleton loader ──────────────────────────────────────────
const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-surface-container-highest rounded-xl ${className}`} />
);

// ── Status badge ─────────────────────────────────────────────
const STATUS_MAP = {
  PENDING:    { label: 'Chờ xử lý',  cls: 'bg-amber-500/10 text-amber-400' },
  PROCESSING: { label: 'Đang xử lý', cls: 'bg-blue-500/10 text-blue-400' },
  SHIPPED:    { label: 'Đang giao',  cls: 'bg-primary/10 text-primary' },
  COMPLETED:  { label: 'Hoàn thành', cls: 'bg-emerald-500/10 text-emerald-400' },
  CANCELED:   { label: 'Đã hủy',     cls: 'bg-red-500/10 text-red-400' },
};

export default function Dashboard() {
  const dispatch = useDispatch();
  const { summary, loading, error, filter, aiInsight, loadingAiInsight, aiInsightError } = useSelector((state) => state.dashboard);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Fetch khi filter thay đổi
  useEffect(() => {
    dispatch(fetchDashboardSummary({ from: filter.from, to: filter.to }));
  }, [dispatch, filter.from, filter.to]);

  const handlePreset = (days) => {
    const range = getPresetRange(days);
    dispatch(setFilter({ ...range, preset: days }));
  };

  const handleRefresh = () => {
    dispatch(fetchDashboardSummary({ from: filter.from, to: filter.to }));
  };

  const handleGenerateAiInsight = () => {
    if (summary) {
      dispatch(fetchAiInsight(summary));
    }
  };

  // ── Derived values ──────────────────────────────────────────
  const s = summary;
  const revenueGrowthPositive = s ? s.revenueGrowthPercent >= 0 : true;
  const ordersGrowthPositive  = s ? s.ordersGrowthCount >= 0 : true;

  // Tỉ lệ hoàn thành
  const completionRate = (s && s.totalOrders > 0)
    ? ((s.completedOrders / s.totalOrders) * 100).toFixed(1)
    : '0.0';

  // --- Tính toán biểu đồ động SVG ---
  const chartData = (s?.revenueByDay || []).slice(-7);
  // Default to 7 days if no data
  const displayData = chartData.length > 1 ? chartData : [
    { label: 'T2', revenue: 0 }, { label: 'T3', revenue: 0 }, { label: 'T4', revenue: 0 }, 
    { label: 'T5', revenue: 0 }, { label: 'T6', revenue: 0 }, { label: 'T7', revenue: 0 }, { label: 'CN', revenue: 0 }
  ];

  const maxRev = Math.max(...displayData.map(d => d.revenue || 0));
  const maxVal = maxRev > 0 ? maxRev * 1.2 : 100; // 20% padding at top

  const points = displayData.map((d, i) => {
    const x = (i / (displayData.length - 1)) * 100;
    const y = 90 - ((d.revenue || 0) / maxVal) * 80; // y goes from 90 (bottom) up to 10 (top)
    return { x, y };
  });

  const pathString = points.length > 1 ? (() => {
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const curr = points[i];
      const next = points[i + 1];
      const cp1x = curr.x + (next.x - curr.x) / 2;
      const cp2x = curr.x + (next.x - curr.x) / 2;
      d += ` C ${cp1x} ${curr.y}, ${cp2x} ${next.y}, ${next.x} ${next.y}`;
    }
    return d;
  })() : 'M0 90 L100 90';

  const fillPath = `${pathString} L 100 100 L 0 100 Z`;
  // -------------------------------

  return (
    <div className="flex flex-col gap-8 md:gap-10">
      {/* ── Header & Bộ lọc ── */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-on-surface">Tổng quan Hệ thống</h2>
          <p className="text-on-surface-variant mt-1 text-sm md:text-base">
            Số liệu từ <span className="font-semibold text-primary">{filter.from}</span> đến <span className="font-semibold text-primary">{filter.to}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          {/* Preset buttons */}
          {DATE_PRESETS.map(({ label, days }) => (
            <button
              key={days}
              onClick={() => handlePreset(days)}
              className={`whitespace-nowrap px-4 py-2 text-sm font-bold rounded-2xl transition-all flex items-center gap-1.5 ${
                filter.preset === days
                  ? 'signature-gradient text-on-primary-fixed shadow-lg shadow-primary/20'
                  : 'bg-surface-container-highest text-on-surface-variant hover:text-primary'
              }`}
            >
              <MdCalendarToday className="text-base" />
              {label}
            </button>
          ))}
          {/* Refresh */}
          <button
            onClick={handleRefresh}
            className="p-2 rounded-xl bg-surface-container-highest text-on-surface-variant hover:text-primary transition-colors"
            title="Làm mới"
          >
            <MdRefresh className={`text-xl ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Button variant="primary" className="flex items-center gap-2 rounded-xl h-[38px] px-4" onClick={() => setIsPrintModalOpen(true)}>
            <MdPrint /> Xuất báo cáo
          </Button>
        </div>
      </div>

      {/* ── Lỗi ── */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl px-5 py-3 text-sm font-medium">
          ⚠️ {error}
        </div>
      )}

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Doanh thu */}
        <div className="bg-surface-container p-6 rounded-3xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <MdPayments className="text-5xl" />
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Tổng Doanh thu</p>
          <div className="flex items-baseline gap-2 mt-2">
            {loading ? <Skeleton className="h-9 w-36" /> : (
              <h3 className="text-2xl font-black text-on-surface">{formatCurrency(s?.totalRevenue ?? 0)}</h3>
            )}
            {!loading && (
              <span className={`text-xs font-bold flex items-center ${revenueGrowthPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                {revenueGrowthPositive ? <MdTrendingUp className="text-sm mr-1" /> : <MdTrendingDown className="text-sm mr-1" />}
                {Math.abs(s?.revenueGrowthPercent ?? 0).toFixed(1)}%
              </span>
            )}
          </div>
          <div className="mt-4 h-1 w-full bg-surface-container-highest rounded-full overflow-hidden">
            <div className="h-full signature-gradient w-[75%]" />
          </div>
        </div>

        {/* Đơn hàng */}
        <div className="bg-surface-container p-6 rounded-3xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <MdShoppingBag className="text-5xl" />
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Đơn hàng</p>
          <div className="flex items-baseline gap-2 mt-2">
            {loading ? <Skeleton className="h-9 w-20" /> : (
              <h3 className="text-3xl font-black text-on-surface">{s?.totalOrders ?? 0}</h3>
            )}
            {!loading && (
              <span className={`text-xs font-bold flex items-center ${ordersGrowthPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                {ordersGrowthPositive ? <MdAdd className="text-sm mr-1" /> : <MdTrendingDown className="text-sm mr-1" />}
                {s?.ordersGrowthCount >= 0 ? '+' : ''}{s?.ordersGrowthCount ?? 0}
              </span>
            )}
          </div>
          <div className="mt-4 flex justify-between text-[10px] text-on-surface-variant font-semibold">
            <span>Chờ: {s?.pendingOrders ?? 0}</span>
            <span>Xong: {s?.completedOrders ?? 0}</span>
            <span>Hủy: {s?.canceledOrders ?? 0}</span>
          </div>
        </div>

        {/* Khách hàng */}
        <div className="bg-surface-container p-6 rounded-3xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <MdGroupAdd className="text-5xl" />
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Khách hàng</p>
          <div className="flex items-baseline gap-2 mt-2">
            {loading ? <Skeleton className="h-9 w-20" /> : (
              <h3 className="text-3xl font-black text-on-surface">{s?.totalCustomers ?? 0}</h3>
            )}
            {!loading && s?.newCustomers > 0 && (
              <span className="text-primary text-xs font-bold flex items-center">
                <MdTrendingUp className="text-sm mr-1" /> +{s.newCustomers} mới
              </span>
            )}
          </div>
          <p className="mt-3 text-[10px] text-on-surface-variant font-semibold">TRONG KỲ ĐÃ CHỌN</p>
        </div>

        {/* Tỉ lệ hoàn thành */}
        <div className="bg-surface-container p-6 rounded-3xl relative overflow-hidden group border border-primary/10">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <MdInsights className="text-5xl text-secondary" />
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Hoàn thành</p>
          <div className="flex items-baseline gap-2 mt-2">
            {loading ? <Skeleton className="h-9 w-20" /> : (
              <h3 className="text-3xl font-black text-on-surface">{completionRate}%</h3>
            )}
          </div>
          <div className="mt-4 flex justify-between items-center">
            <span className="text-[10px] text-on-surface-variant font-bold">TỈ LỆ ĐƠN THÀNH CÔNG</span>
            <span className="text-[10px] bg-secondary/10 text-secondary px-2 py-0.5 rounded-full font-bold">
              {s?.totalProducts ?? 0} SP
            </span>
          </div>
        </div>
      </div>

      {/* ── AI Insight Box ── */}
      <div className="bg-gradient-to-r from-primary/10 via-secondary/10 to-purple-500/10 p-6 md:p-8 rounded-3xl border border-primary/20 relative overflow-hidden">
        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between z-10 relative">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white flex-shrink-0 shadow-lg shadow-primary/30">
              <MdAutoAwesome className="text-2xl" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-on-surface flex items-center gap-2">
                Trợ lý AI Luminous
                <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary text-[10px] font-black uppercase tracking-wider">Beta</span>
              </h4>
              <p className="text-sm text-on-surface-variant mt-1">Phân tích chuyên sâu dựa trên số liệu kinh doanh hiện tại của bạn.</p>
            </div>
          </div>
          
          <Button 
            variant="primary" 
            className="flex items-center gap-2 whitespace-nowrap shadow-lg shadow-primary/20"
            onClick={handleGenerateAiInsight}
            disabled={loadingAiInsight || !summary || loading}
          >
            {loadingAiInsight ? (
              <span className="animate-pulse">Đang phân tích...</span>
            ) : (
              <>
                <MdAutoAwesome /> {aiInsight ? "Phân tích lại" : "Tạo phân tích AI"}
              </>
            )}
          </Button>
        </div>

        {/* Kết quả Insight */}
        {(aiInsight || loadingAiInsight || aiInsightError) && (
          <div className="mt-6 bg-surface-container-lowest/80 backdrop-blur-md rounded-2xl p-5 border border-outline-variant/30">
            {loadingAiInsight ? (
              <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/6" />
              </div>
            ) : aiInsightError ? (
              <p className="text-red-500 text-sm">⚠️ {aiInsightError}</p>
            ) : (
              <p className="text-on-surface text-sm md:text-base leading-relaxed font-medium">
                {aiInsight}
              </p>
            )}
          </div>
        )}
      </div>

      {/* ── Biểu đồ (giữ nguyên UI) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        {/* Doanh số theo thời gian — giữ nguyên SVG mock, dữ liệu text bên dưới */}
        <div className="lg:col-span-2 bg-surface-container p-6 md:p-8 rounded-3xl">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h4 className="text-xl font-bold text-on-surface">Doanh số theo thời gian</h4>
              <p className="text-sm text-on-surface-variant">
                {s ? `${s.revenueByDay?.length ?? 0} ngày có giao dịch` : 'Đang tải...'}
              </p>
            </div>
            <button className="w-8 h-8 rounded-lg bg-surface-container-highest text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center">
              <MdMoreHoriz size={20} />
            </button>
          </div>

          {/* Chart SVG giữ nguyên */}
          <div className="relative h-64 w-full flex items-end justify-between px-2">
            <div className="absolute inset-0 flex flex-col justify-between py-2 pointer-events-none opacity-20">
              <div className="w-full h-px bg-on-surface-variant" />
              <div className="w-full h-px bg-on-surface-variant" />
              <div className="w-full h-px bg-on-surface-variant" />
              <div className="w-full h-px bg-on-surface-variant" />
            </div>
            <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
              <path d={fillPath} fill="url(#grad1)" opacity="0.1" className="transition-all duration-1000 ease-in-out" />
              <path d={pathString} fill="none" stroke="url(#grad1)" strokeWidth="2" className="transition-all duration-1000 ease-in-out" />
              <defs>
                <linearGradient id="grad1" x1="0%" x2="100%" y1="0%" y2="0%">
                  <stop offset="0%" style={{ stopColor: '#ff87bc', stopOpacity: 1 }} />
                  <stop offset="100%" style={{ stopColor: '#ad89ff', stopOpacity: 1 }} />
                </linearGradient>
              </defs>
            </svg>
            {displayData.map((day, idx) => {
              // Extract a short label: e.g. "2026-05-31" -> "31/05", or keep "T2" if mockup
              let label = day.label;
              if (label.includes('-')) {
                const parts = label.split('-');
                label = `${parts[2]}/${parts[1]}`;
              }
              return (
                <div key={idx} className="z-10 flex flex-col items-center gap-2 group cursor-pointer">
                  {/* Chấm tròn xuất hiện ở các điểm có doanh thu hoặc hover */}
                  <div className={`w-2 h-2 rounded-full ring-4 transition-all duration-300 ${day.revenue > 0 ? 'bg-primary ring-primary/20 opacity-100' : 'bg-on-surface-variant ring-transparent opacity-0 group-hover:opacity-100 group-hover:bg-primary'}`} />
                  <span className="text-[10px] font-bold text-on-surface-variant whitespace-nowrap">{label}</span>
                  
                  {/* Tooltip ẩn */}
                  <div className="absolute top-4 bg-surface-container-highest px-3 py-1.5 rounded-lg border border-outline-variant shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 text-center">
                    <p className="text-[10px] uppercase font-bold text-primary">{label}</p>
                    <p className="text-sm font-black">{formatCurrency(day.revenue || 0)}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Số liệu thực bên dưới chart */}
          <div className="mt-4 grid grid-cols-3 gap-3 border-t border-outline-variant/10 pt-4">
            <div className="text-center">
              <p className="text-[10px] text-on-surface-variant font-bold uppercase">Doanh thu</p>
              {loading ? <Skeleton className="h-5 w-20 mx-auto mt-1" /> : (
                <p className="text-sm font-black text-primary mt-1">{formatCurrency(s?.totalRevenue ?? 0)}</p>
              )}
            </div>
            <div className="text-center">
              <p className="text-[10px] text-on-surface-variant font-bold uppercase">Đơn hàng</p>
              {loading ? <Skeleton className="h-5 w-12 mx-auto mt-1" /> : (
                <p className="text-sm font-black text-on-surface mt-1">{s?.totalOrders ?? 0}</p>
              )}
            </div>
            <div className="text-center">
              <p className="text-[10px] text-on-surface-variant font-bold uppercase">Khách mới</p>
              {loading ? <Skeleton className="h-5 w-12 mx-auto mt-1" /> : (
                <p className="text-sm font-black text-secondary mt-1">{s?.newCustomers ?? 0}</p>
              )}
            </div>
          </div>
        </div>

        {/* Phân bổ đơn hàng — giữ nguyên Donut SVG */}
        <div className="bg-surface-container p-6 md:p-8 rounded-3xl">
          <h4 className="text-xl font-bold text-on-surface mb-2">Trạng thái Đơn hàng</h4>
          <p className="text-sm text-on-surface-variant mb-6">Phân bổ theo trạng thái</p>

          {/* Donut giữ nguyên */}
          <div className="relative flex justify-center mb-6">
            <svg className="w-40 h-40 -rotate-90">
              <circle cx="80" cy="80" fill="transparent" r="64" stroke="#1d2636" strokeWidth="20" />
              <circle className="transition-all duration-1000" cx="80" cy="80" fill="transparent" r="64"
                stroke="#ff87bc" strokeDasharray="402" strokeDashoffset="120" strokeWidth="20" />
              <circle className="transition-all duration-1000" cx="80" cy="80" fill="transparent" r="64"
                stroke="#ad89ff" strokeDasharray="402" strokeDashoffset="320" strokeWidth="20" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {loading ? <Skeleton className="h-8 w-14" /> : (
                <span className="text-2xl font-black text-on-surface">{s?.totalOrders ?? 0}</span>
              )}
              <span className="text-[10px] font-bold text-on-surface-variant uppercase">Tổng đơn</span>
            </div>
          </div>

          {/* Legend với dữ liệu thực */}
          <div className="space-y-3">
            {loading ? (
              [...Array(3)].map((_, i) => <Skeleton key={i} className="h-5 w-full" />)
            ) : (
              Object.entries(s?.orderStatusBreakdown ?? {}).slice(0, 4).map(([status, count]) => {
                const info = STATUS_MAP[status] || { label: status, cls: 'text-on-surface-variant' };
                const pct = s?.totalOrders > 0 ? ((count / s.totalOrders) * 100).toFixed(0) : 0;
                return (
                  <div key={status} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${status === 'COMPLETED' ? 'bg-primary' : status === 'PENDING' ? 'bg-amber-400' : 'bg-secondary'}`} />
                      <span className="text-sm font-semibold text-on-surface">{info.label}</span>
                    </div>
                    <span className="text-sm font-bold">{count} ({pct}%)</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* ── Top sản phẩm bán chạy ── */}
      {s?.topSellingProducts?.length > 0 && (
        <div className="bg-surface-container p-4 md:p-8 rounded-3xl">
          <h4 className="text-xl font-bold text-on-surface mb-6">Top Sản phẩm Bán chạy</h4>
          <div className="space-y-3">
            {s.topSellingProducts.map((p, idx) => (
              <div key={p.productId} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-surface-bright transition-colors">
                <span className="text-lg font-black text-on-surface-variant w-6 text-center">{idx + 1}</span>
                <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 bg-surface-container-highest">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-on-surface-variant text-xs">N/A</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-on-surface truncate">{p.name}</p>
                  <p className="text-xs text-on-surface-variant">Đã bán: <span className="font-bold text-primary">{p.sold}</span></p>
                </div>
                <span className="text-sm font-black text-on-surface">{formatCurrency(p.revenue)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Đơn hàng gần đây ── */}
      <div className="bg-surface-container p-4 md:p-8 rounded-3xl overflow-hidden">
        <div className="flex justify-between items-center mb-8 px-2 md:px-0">
          <div>
            <h4 className="text-xl font-bold text-on-surface">Đơn hàng Gần đây</h4>
            <p className="text-sm text-on-surface-variant">5 đơn hàng mới nhất trong hệ thống</p>
          </div>
          <a href="/orders" className="text-primary text-sm font-bold hover:underline whitespace-nowrap hidden sm:block">Xem Tất cả</a>
        </div>

        <div className="overflow-x-auto w-full pb-2">
          <table className="w-full text-left border-separate border-spacing-y-3 min-w-[600px]">
            <thead>
              <tr className="text-on-surface-variant text-[10px] uppercase tracking-widest font-black">
                <th className="px-4 pb-2">Mã Đơn</th>
                <th className="px-4 pb-2">Khách hàng</th>
                <th className="px-4 pb-2">Ngày đặt</th>
                <th className="px-4 pb-2">Thành tiền</th>
                <th className="px-4 pb-2 text-right">Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(5)].map((__, j) => (
                      <td key={j} className="px-4 py-3 bg-surface-container-low first:rounded-l-2xl last:rounded-r-2xl">
                        <Skeleton className="h-4 w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : (s?.recentOrders ?? []).map((order) => {
                const statusInfo = STATUS_MAP[order.status] || { label: order.status, cls: 'bg-gray-500/10 text-gray-400' };
                return (
                  <tr key={order.orderId} className="group hover:bg-surface-bright transition-colors rounded-2xl">
                    <td className="px-4 py-4 bg-surface-container-low rounded-l-2xl font-bold text-sm">#{order.orderId}</td>
                    <td className="px-4 py-4 bg-surface-container-low">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">{order.customerName}</span>
                        <span className="text-xs text-on-surface-variant">{order.customerEmail}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 bg-surface-container-low text-sm text-on-surface-variant">{order.createdAt}</td>
                    <td className="px-4 py-4 bg-surface-container-low text-sm font-bold">{formatCurrency(order.totalAmount)}</td>
                    <td className="px-4 py-4 bg-surface-container-low rounded-r-2xl text-right">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${statusInfo.cls}`}>
                        {statusInfo.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <PrintReportModal isOpen={isPrintModalOpen} onClose={() => setIsPrintModalOpen(false)} summary={s} filter={filter} />
    </div>
  );
}
