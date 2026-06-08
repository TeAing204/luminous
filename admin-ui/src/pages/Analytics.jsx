import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { MdTrendingUp, MdTrendingDown, MdHorizontalRule, MdMoreVert, MdRefresh, MdPrint } from 'react-icons/md';
import { HiOutlineSparkles } from 'react-icons/hi2';
import Button from '../components/ui/Button';
import { formatCurrency } from '../utils/formatUtils';
import { fetchDashboardSummary, setFilter, DATE_PRESETS, getPresetRange } from '../store/slices/dashboardSlice';
import PrintReportModal from '../components/report/PrintReportModal';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-surface-container-highest rounded-xl ${className}`} />
);

export default function Analytics() {
  const dispatch = useDispatch();
  const { summary: s, loading, error, filter } = useSelector((state) => state.dashboard);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [topVariants, setTopVariants] = useState([]);
  const [variantsLoading, setVariantsLoading] = useState(false);

  useEffect(() => {
    if (!s) {
      dispatch(fetchDashboardSummary({ from: filter.from, to: filter.to }));
    }
  }, [dispatch, filter.from, filter.to]);

  // Fetch Top Variants khi filter thay đổi
  useEffect(() => {
    const fetchVariants = async () => {
      setVariantsLoading(true);
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API_BASE_URL}/admin/dashboard/top-variants`, {
          params: { from: filter.from, to: filter.to, limit: 10 },
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        setTopVariants(res.data || []);
      } catch {
        setTopVariants([]);
      } finally {
        setVariantsLoading(false);
      }
    };
    fetchVariants();
  }, [filter.from, filter.to]);

  const handlePreset = (days) => {
    const range = getPresetRange(days);
    dispatch(setFilter({ ...range, preset: days }));
    dispatch(fetchDashboardSummary(range));
  };

  const avgOrderValue = (s && s.totalOrders > 0)
    ? (Number(s.totalRevenue) / s.totalOrders)
    : 0;

  const completionRate = (s && s.totalOrders > 0)
    ? ((s.completedOrders / s.totalOrders) * 100).toFixed(1)
    : '0.0';

  const cancelRate = (s && s.totalOrders > 0)
    ? ((s.canceledOrders / s.totalOrders) * 100).toFixed(1)
    : '0.0';

  const metrics = [
    {
      title: 'Tổng Doanh Thu',
      value: loading ? null : formatCurrency(s?.totalRevenue ?? 0),
      change: `${s?.revenueGrowthPercent >= 0 ? '+' : ''}${(s?.revenueGrowthPercent ?? 0).toFixed(1)}%`,
      progress: '75%',
      color: 'primary',
      icon: s?.revenueGrowthPercent >= 0 ? <MdTrendingUp /> : <MdTrendingDown />,
    },
    {
      title: 'Tổng Đơn hàng',
      value: loading ? null : `${s?.totalOrders ?? 0}`,
      change: `${s?.ordersGrowthCount >= 0 ? '+' : ''}${s?.ordersGrowthCount ?? 0}`,
      progress: '55%',
      color: 'secondary',
      icon: <MdTrendingUp />,
    },
    {
      title: 'Tỷ lệ Hủy đơn',
      value: loading ? null : `${cancelRate}%`,
      change: `${cancelRate}%`,
      progress: `${cancelRate}%`,
      color: 'error',
      icon: <MdTrendingDown />,
    },
    {
      title: 'Gtrị Đơn TB',
      value: loading ? null : formatCurrency(avgOrderValue),
      change: '—',
      progress: '66%',
      color: 'on-surface-variant',
      icon: <MdHorizontalRule />,
    },
  ];

  return (
    <div className="flex flex-col h-full relative space-y-10">

      {/* ── Header ── */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <h2 className="text-3xl md:text-4xl font-black text-on-surface tracking-tight mb-2">Thống kê Chuyên sâu</h2>
          <p className="text-on-surface-variant font-medium">
            Từ <span className="font-semibold text-primary">{filter.from}</span> đến <span className="font-semibold text-primary">{filter.to}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-surface-container-low p-1 rounded-xl shadow-inner flex-wrap gap-1">
            {DATE_PRESETS.map(({ label, days }) => (
              <button
                key={days}
                onClick={() => handlePreset(days)}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
                  filter.preset === days
                    ? 'bg-surface-container-highest text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            onClick={() => dispatch(fetchDashboardSummary({ from: filter.from, to: filter.to }))}
            className="p-2 rounded-xl bg-surface-container text-on-surface-variant hover:text-primary border border-outline-variant transition-colors"
            title="Làm mới"
          >
            <MdRefresh className={`text-xl ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Button variant="primary" className="flex items-center gap-2 rounded-xl h-[38px] px-4" onClick={() => setIsPrintModalOpen(true)}>
            <MdPrint /> In báo cáo
          </Button>
        </div>
      </section>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl px-5 py-3 text-sm font-medium">
          ⚠️ {error}
        </div>
      )}

      {/* ── Top Metrics ── */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, i) => (
          <div key={i} className="bg-surface-container p-6 rounded-[1.5rem] shadow-lg flex flex-col justify-between h-36 border border-outline-variant">
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">{metric.title}</span>
              <span className={`flex items-center text-${metric.color === 'on-surface-variant' ? 'on-surface' : metric.color} text-[10px] font-bold px-2 py-1 bg-${metric.color}/10 rounded-full border border-${metric.color}/20`}>
                <span className="mr-1">{metric.icon}</span>{metric.change}
              </span>
            </div>
            {loading ? <Skeleton className="h-9 w-32" /> : (
              <div className="text-2xl font-black text-on-surface tracking-tighter">{metric.value}</div>
            )}
            <div className="w-full h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
              <div className={`h-full bg-${metric.color}`} style={{ width: metric.progress }} />
            </div>
          </div>
        ))}
      </section>

      {/* ── Charts row ── */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {(() => {
          const rawBarData = s?.revenueByMonth || [];
          const barData = rawBarData.length > 0 ? rawBarData.slice(-7) : [
            { label: 'T1', revenue: 0 }, { label: 'T2', revenue: 0 }, { label: 'T3', revenue: 0 },
            { label: 'T4', revenue: 0 }, { label: 'T5', revenue: 0 }, { label: 'T6', revenue: 0 }, { label: 'T7', revenue: 0 }
          ];
          const maxBarRev = Math.max(...barData.map(d => d.revenue || 0));
          const maxBarVal = maxBarRev > 0 ? maxBarRev * 1.1 : 100;

          return (
            <div className="lg:col-span-2 bg-surface-container p-8 rounded-[1.5rem] shadow-xl relative overflow-hidden group border border-outline-variant">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xl font-bold text-on-surface">Phân tích Doanh thu</h3>
                  <p className="text-sm text-on-surface-variant">
                    {s?.revenueByMonth?.length > 0
                      ? `${s.revenueByMonth.length} tháng có dữ liệu`
                      : 'Chưa có giao dịch trong kỳ'}
                  </p>
                </div>
                <button className="p-2 rounded-lg bg-surface-container-highest text-on-surface hover:text-primary transition-colors">
                  <MdMoreVert size={20} />
                </button>
              </div>

              <div className="h-64 w-full flex items-end justify-between relative gap-1">
                <div className="absolute left-1/2 top-4 -translate-x-1/2 bg-surface-container-highest p-3 rounded-xl border border-primary/20 shadow-2xl z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="text-[10px] uppercase font-bold text-primary mb-1">Doanh thu kỳ này</div>
                  <div className="text-lg font-black">{formatCurrency(s?.totalRevenue ?? 0)}</div>
                </div>
                {barData.map((d, index, arr) => {
                  const h = d.revenue > 0 ? (d.revenue / maxBarVal) * 100 : 5;
                  return (
                    <div key={index} className="flex-1 flex flex-col justify-end group/bar relative">
                      <div
                        className="bg-gradient-to-t from-primary/5 to-primary/40 rounded-t-lg transition-all duration-700 hover:opacity-80 relative w-full"
                        style={{ height: `${h}%` }}
                      >
                        {index === arr.length - 1 && d.revenue > 0 && (
                          <div className="absolute -top-1 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_10px_#fff] shadow-primary/50" />
                        )}
                      </div>
                      <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-surface-container-highest px-2 py-1 rounded border border-outline-variant opacity-0 group-hover/bar:opacity-100 transition-opacity pointer-events-none z-20 whitespace-nowrap shadow-lg">
                        <p className="text-[10px] font-bold text-primary text-center">{d.label}</p>
                        <p className="text-xs font-black">{formatCurrency(d.revenue)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between mt-6 px-2 text-[10px] font-bold text-on-surface-variant tracking-widest uppercase">
                {barData.map((p, i) => (
                  <span key={i}>{p.label}</span>
                ))}
              </div>
            </div>
          );
        })()}

        <div className="bg-surface-container p-8 rounded-[1.5rem] shadow-xl flex flex-col border border-outline-variant">
          <h3 className="text-xl font-bold text-on-surface mb-6">Trạng thái Đơn hàng</h3>
          <div className="space-y-4 flex-1">
            {loading ? (
              [...Array(4)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)
            ) : Object.entries(s?.orderStatusBreakdown ?? {}).map(([status, count], i) => {
              const total = s?.totalOrders || 1;
              const pct = Math.round((count / total) * 100);
              const colors = ['bg-gradient-to-r from-primary to-secondary', 'bg-secondary', 'bg-amber-400', 'bg-on-surface-variant', 'bg-red-400'];
              const textColors = ['text-primary', 'text-secondary', 'text-amber-400', 'text-on-surface-variant', 'text-red-400'];
              const labels = { PENDING: 'Chờ xử lý', PROCESSING: 'Đang xử lý', SHIPPED: 'Đang giao', COMPLETED: 'Hoàn thành', CANCELED: 'Đã hủy' };
              return (
                <div key={status} className="group">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-semibold text-on-surface">{labels[status] || status}</span>
                    <span className={`text-sm font-bold ${textColors[i] || 'text-on-surface'}`}>{count} ({pct}%)</span>
                  </div>
                  <div className="h-3 w-full bg-surface-container-highest rounded-full overflow-hidden">
                    <div className={`h-full ${colors[i] || 'bg-primary'} transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-8 pt-6 border-t border-outline-variant/10">
            <Button variant="outline" className="w-full" onClick={() => window.location.href = '/orders'}>
              Xem Chi tiết Đơn hàng
            </Button>
          </div>
        </div>
      </section>

      {/* ── Top sản phẩm + KPI ── */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-surface-container p-8 rounded-[1.5rem] shadow-xl border border-outline-variant">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h3 className="text-xl font-bold text-on-surface">Top Sản phẩm Bán chạy</h3>
              <p className="text-sm text-on-surface-variant">Xếp hạng theo số lượng bán</p>
            </div>
          </div>
          {loading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : (s?.topSellingProducts?.length ?? 0) === 0 ? (
            <div className="text-center py-10 text-on-surface-variant text-sm">Chưa có dữ liệu</div>
          ) : (
            <div className="space-y-4">
              {s.topSellingProducts.map((p, idx) => (
                <div key={p.productId} className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-bright transition-colors">
                  <span className="w-6 text-center font-black text-lg text-on-surface-variant">{idx + 1}</span>
                  <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-surface-container-highest">
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-on-surface-variant">N/A</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-on-surface truncate">{p.name}</p>
                    <p className="text-xs text-on-surface-variant">Bán: <span className="font-bold text-primary">{p.sold}</span></p>
                  </div>
                  <span className="text-sm font-black text-on-surface">{formatCurrency(p.revenue)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-surface-container p-8 rounded-[1.5rem] shadow-xl border border-outline-variant">
          <h3 className="text-xl font-bold text-on-surface mb-8">Tóm tắt Kỳ</h3>
          <div className="space-y-6">
            {[
              { label: 'Tổng doanh thu', value: loading ? '...' : formatCurrency(s?.totalRevenue ?? 0), sub: `${s?.revenueGrowthPercent >= 0 ? '+' : ''}${(s?.revenueGrowthPercent ?? 0).toFixed(1)}% so với kỳ trước`, color: 'text-primary' },
              { label: 'Tổng đơn hàng', value: loading ? '...' : `${s?.totalOrders ?? 0} đơn`, sub: `${s?.completedOrders ?? 0} hoàn thành · ${s?.canceledOrders ?? 0} hủy`, color: 'text-on-surface' },
              { label: 'Khách hàng mới', value: loading ? '...' : `+${s?.newCustomers ?? 0}`, sub: `Tổng: ${s?.totalCustomers ?? 0} khách hàng`, color: 'text-secondary' },
              { label: 'Giá trị đơn TB', value: loading ? '...' : formatCurrency(avgOrderValue), sub: `Tỉ lệ hoàn thành: ${completionRate}%`, color: 'text-emerald-400' },
              { label: 'Sản phẩm', value: loading ? '...' : `${s?.totalProducts ?? 0} SP`, sub: `${s?.lowStockProducts ?? 0} sắp hết hàng (≤5)`, color: 'text-amber-400' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-on-surface">{item.label}</p>
                  <p className="text-xs text-on-surface-variant">{item.sub}</p>
                </div>
                <span className={`text-base font-black ${item.color}`}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Top Biến Thể Bán Chạy ── */}
      <section className="bg-surface-container rounded-[1.5rem] shadow-xl border border-outline-variant overflow-hidden">
        <div className="p-8 pb-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
              <HiOutlineSparkles size={18} className="text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-on-surface">Top Biến Thể Bán Chạy</h3>
              <p className="text-sm text-on-surface-variant">Phân tích chi tiết theo variant — màu sắc, size, phiên bản</p>
            </div>
          </div>
        </div>

        {variantsLoading ? (
          <div className="px-8 pb-8 space-y-3">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
          </div>
        ) : topVariants.length === 0 ? (
          <div className="text-center py-10 text-on-surface-variant text-sm px-8 pb-8">
            Chưa có dữ liệu biến thể trong khoảng thời gian này.
          </div>
        ) : (
          <div className="overflow-x-auto px-8 pb-8">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-outline-variant/30">
                  <th className="text-left py-3 text-xs font-bold text-on-surface-variant uppercase tracking-wider w-10">#</th>
                  <th className="text-left py-3 text-xs font-bold text-on-surface-variant uppercase tracking-wider">Biến thể (SKU)</th>
                  <th className="text-left py-3 text-xs font-bold text-on-surface-variant uppercase tracking-wider hidden md:table-cell">Sản phẩm</th>
                  <th className="text-center py-3 text-xs font-bold text-on-surface-variant uppercase tracking-wider">Đã bán</th>
                  <th className="text-right py-3 text-xs font-bold text-on-surface-variant uppercase tracking-wider">Doanh thu</th>
                </tr>
              </thead>
              <tbody>
                {topVariants.map((v, idx) => (
                  <tr key={v.variantId} className="border-b border-outline-variant/10 hover:bg-surface-bright transition-colors">
                    <td className="py-4 pr-3">
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${
                        idx === 0 ? 'bg-amber-400 text-white' :
                        idx === 1 ? 'bg-gray-400 text-white' :
                        idx === 2 ? 'bg-orange-400 text-white' :
                        'bg-surface-container-highest text-on-surface-variant'
                      }`}>
                        {idx + 1}
                      </span>
                    </td>
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-3">
                        {v.imageUrl ? (
                          <img src={v.imageUrl} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" alt={v.variantLabel} />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-surface-container-highest flex items-center justify-center text-xs text-on-surface-variant flex-shrink-0">N/A</div>
                        )}
                        <span className="font-mono text-xs bg-surface-container-highest px-2 py-1 rounded-md text-on-surface font-semibold">{v.variantLabel}</span>
                      </div>
                    </td>
                    <td className="py-4 pr-4 hidden md:table-cell">
                      <span className="text-on-surface font-medium">{v.productName}</span>
                    </td>
                    <td className="py-4 text-center">
                      <span className="font-black text-primary text-base">{v.quantitySold}</span>
                    </td>
                    <td className="py-4 text-right">
                      <span className="font-black text-on-surface">{formatCurrency(v.revenue)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <PrintReportModal isOpen={isPrintModalOpen} onClose={() => setIsPrintModalOpen(false)} summary={s} filter={filter} />
    </div>
  );
}
