import React from 'react';
import { createPortal } from 'react-dom';
import { MdClose, MdPrint, MdDownload } from 'react-icons/md';
import { formatCurrency } from '../../utils/formatUtils';
import Button from '../ui/Button';
import './PrintReportModal.css';

const PrintReportModal = ({ isOpen, onClose, summary, filter }) => {
  if (!isOpen || !summary) return null;

  const handlePrint = () => {
    window.print();
  };

  const currentDate = new Date();
  const formattedPrintTime = `${currentDate.getHours().toString().padStart(2, '0')}:${currentDate.getMinutes().toString().padStart(2, '0')} ${currentDate.getDate().toString().padStart(2, '0')}/${(currentDate.getMonth() + 1).toString().padStart(2, '0')}/${currentDate.getFullYear()}`;

  // Calculated fields
  const avgOrderValue = summary.totalOrders > 0 
    ? (Number(summary.totalRevenue) / summary.totalOrders) 
    : 0;
    
  const completionRate = summary.totalOrders > 0 
    ? ((summary.completedOrders / summary.totalOrders) * 100).toFixed(1) 
    : '0.0';

  return createPortal(
    <div className="print-modal-overlay">
      <div className="print-modal-content">
        {/* Screen Header (Hidden in Print) */}
        <div className="print-modal-header">
          <h3>Xem trước Báo cáo (A4)</h3>
          <div className="print-modal-actions">
            <Button variant="outline" onClick={onClose}>
              Đóng
            </Button>
            <Button variant="primary" onClick={handlePrint} className="flex items-center gap-2">
              <MdPrint /> In / Lưu PDF
            </Button>
          </div>
        </div>

        {/* Report Body (Printed content) */}
        <div className="print-modal-body">
          <div id="printable-report" className="report-paper">
            
            {/* Header */}
            <div className="report-header">
              <div className="report-company-info">
                <div className="report-company-name">CÔNG TY TNHH LUMINOUS</div>
                <div>Địa chỉ: Trụ sở chính, Hà Nội, Việt Nam</div>
                <div>Điện thoại: 0123.456.789</div>
                <div>Email: admin@luminous.com</div>
              </div>
              <div className="report-meta-info">
                <div>Số: BC-{new Date().getFullYear()}{new Date().getMonth() + 1}/HQKD</div>
              </div>
            </div>

            {/* Title */}
            <div className="report-title">
              <h1>BÁO CÁO KẾT QUẢ HOẠT ĐỘNG KINH DOANH</h1>
              <div>Từ ngày: <strong>{filter.from}</strong> — Đến ngày: <strong>{filter.to}</strong></div>
              <div>Ngày lập: {formattedPrintTime.split(' ')[1]}</div>
            </div>

            {/* Section I */}
            <div className="report-section">
              <div className="report-section-title">I. Tổng quan doanh thu</div>
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Chỉ tiêu</th>
                    <th className="text-right">Kỳ này</th>
                    <th className="text-right">Tăng trưởng (so với kỳ trước)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Tổng doanh thu</strong></td>
                    <td className="text-right"><strong>{formatCurrency(summary.totalRevenue)}</strong></td>
                    <td className="text-right">{summary.revenueGrowthPercent >= 0 ? '+' : ''}{summary.revenueGrowthPercent?.toFixed(1) || 0}%</td>
                  </tr>
                  <tr>
                    <td>Số lượng đơn hàng</td>
                    <td className="text-right">{summary.totalOrders} đơn</td>
                    <td className="text-right">{summary.ordersGrowthCount >= 0 ? '+' : ''}{summary.ordersGrowthCount || 0} đơn</td>
                  </tr>
                  <tr>
                    <td>Giá trị đơn hàng trung bình</td>
                    <td className="text-right">{formatCurrency(avgOrderValue)}</td>
                    <td className="text-right">—</td>
                  </tr>
                  <tr>
                    <td>Tỷ lệ hoàn thành đơn</td>
                    <td className="text-right">{completionRate}%</td>
                    <td className="text-right">—</td>
                  </tr>
                  <tr>
                    <td>Khách hàng mới</td>
                    <td className="text-right">{summary.newCustomers} người</td>
                    <td className="text-right">—</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Section II */}
            <div className="report-section">
              <div className="report-section-title">II. Phân tích đơn hàng theo trạng thái</div>
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Trạng thái</th>
                    <th className="text-right">Số lượng (Đơn)</th>
                    <th className="text-right">Tỷ trọng (%)</th>
                  </tr>
                </thead>
                <tbody>
                  {['COMPLETED', 'PROCESSING', 'PENDING', 'SHIPPED', 'CANCELED'].map((status) => {
                    const count = summary.orderStatusBreakdown?.[status] || 0;
                    const percent = summary.totalOrders > 0 ? ((count / summary.totalOrders) * 100).toFixed(1) : 0;
                    
                    const labels = {
                      COMPLETED: 'Hoàn thành',
                      PROCESSING: 'Đang xử lý',
                      PENDING: 'Chờ xử lý',
                      SHIPPED: 'Đang giao',
                      CANCELED: 'Đã hủy'
                    };

                    if (summary.totalOrders === 0 && count === 0) return null; // Hide if no data

                    return (
                      <tr key={status}>
                        <td>{labels[status]}</td>
                        <td className="text-right">{count}</td>
                        <td className="text-right">{percent}%</td>
                      </tr>
                    );
                  })}
                  <tr>
                    <td><strong>Tổng cộng</strong></td>
                    <td className="text-right"><strong>{summary.totalOrders}</strong></td>
                    <td className="text-right"><strong>100%</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Section III */}
            <div className="report-section page-break">
              <div className="report-section-title">III. Top 10 sản phẩm bán chạy</div>
              {summary.topSellingProducts && summary.topSellingProducts.length > 0 ? (
                <table className="report-table">
                  <thead>
                    <tr>
                      <th className="text-center" width="5%">STT</th>
                      <th width="50%">Tên sản phẩm</th>
                      <th className="text-right" width="15%">Đã bán (SP)</th>
                      <th className="text-right" width="30%">Doanh thu mang lại</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.topSellingProducts.slice(0, 10).map((product, index) => (
                      <tr key={product.productId}>
                        <td className="text-center">{index + 1}</td>
                        <td>{product.name}</td>
                        <td className="text-right">{product.sold}</td>
                        <td className="text-right">{formatCurrency(product.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p><i>Không có dữ liệu sản phẩm bán chạy trong kỳ.</i></p>
              )}
            </div>

            {/* Section IV & V */}
            <div className="report-section">
              <div className="report-section-title">IV. Nhận xét & Đánh giá</div>
              <p>1. Doanh thu trong kỳ {summary.revenueGrowthPercent >= 0 ? 'tăng' : 'giảm'} {Math.abs(summary.revenueGrowthPercent || 0).toFixed(1)}% so với kỳ trước đó.</p>
              <p>2. Tỷ lệ hoàn thành đơn hàng đạt {completionRate}%, tỷ lệ hủy đơn là {summary.totalOrders > 0 ? ((summary.canceledOrders / summary.totalOrders) * 100).toFixed(1) : 0}%.</p>
              <p>3. Trong kỳ ghi nhận thêm {summary.newCustomers} khách hàng mới, nâng tổng số khách hàng lên {summary.totalCustomers} khách hàng.</p>
              <p>4. Hệ thống cảnh báo có {summary.lowStockProducts} sản phẩm sắp hết hàng (tồn kho dưới 5 sản phẩm), cần lên kế hoạch nhập hàng kịp thời.</p>
            </div>

            {/* Signatures */}
            <div className="report-signatures">
              <div className="report-signature-block">
                <div className="report-signature-title">Người lập báo cáo</div>
                <div className="report-signature-sub">(Ký, ghi rõ họ tên)</div>
                <div>.................................................</div>
              </div>
              <div className="report-signature-block">
                <div className="report-signature-title">Giám đốc phê duyệt</div>
                <div className="report-signature-sub">(Ký, đóng dấu, ghi rõ họ tên)</div>
                <div>.................................................</div>
              </div>
            </div>

            {/* Footer */}
            <div className="report-footer">
              Tài liệu được xuất từ Hệ thống Quản trị Luminous - In lúc {formattedPrintTime}
            </div>

          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default PrintReportModal;
