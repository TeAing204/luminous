import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { MdPrint, MdClose } from 'react-icons/md';
import Button from '../ui/Button';
import { formatCurrency } from '../../utils/formatUtils';
import './PrintOrderModal.css';

const PrintOrderModal = ({ isOpen, onClose, order }) => {
  const [printType, setPrintType] = useState('INVOICE'); // 'INVOICE' | 'PACKING_SLIP'

  if (!isOpen || !order) return null;

  const handlePrint = () => {
    window.print();
  };

  const printTime = new Date().toLocaleString('vi-VN');

  return createPortal(
    <div className="print-modal-overlay">
      <div className="print-modal-content">
        
        {/* Header - Screen only */}
        <div className="print-modal-header">
          <div className="flex items-center gap-4">
            <h3 className="text-xl font-bold text-on-surface">Tùy chọn in đơn hàng #{order.id}</h3>
            
            {/* Tùy chọn mẫu in */}
            <div className="flex bg-surface-container-low p-1 rounded-lg border border-outline-variant print-settings">
              <button 
                onClick={() => setPrintType('INVOICE')}
                className={`px-4 py-1.5 text-sm font-bold rounded-md transition-colors ${printType === 'INVOICE' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                Hóa đơn (A4)
              </button>
              <button 
                onClick={() => setPrintType('PACKING_SLIP')}
                className={`px-4 py-1.5 text-sm font-bold rounded-md transition-colors ${printType === 'PACKING_SLIP' ? 'bg-secondary text-on-secondary' : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                Phiếu giao hàng (A5)
              </button>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} icon={<MdClose />}>
              Đóng
            </Button>
            <Button variant="primary" onClick={handlePrint} icon={<MdPrint />}>
              Tiến hành In
            </Button>
          </div>
        </div>

        {/* Body - Screen & Print */}
        <div className="print-modal-body">
          <div id="printable-order" className={`order-paper ${printType === 'INVOICE' ? 'size-a4' : 'size-a5'}`}>
            
            {/* INVOICE TEMPLATE */}
            {printType === 'INVOICE' && (
              <>
                <div className="order-print-header">
                  <div>
                    <div className="order-company-name">CÔNG TY TNHH LUMINOUS</div>
                    <div>Địa chỉ: Trụ sở chính, Hà Nội, Việt Nam</div>
                    <div>Hotline: 0123.456.789</div>
                    <div>Email: cskh@luminous.com</div>
                  </div>
                  <div className="order-doc-title">
                    <h1>HÓA ĐƠN BÁN HÀNG</h1>
                    <div>Mã ĐH: <strong>#{order.id}</strong></div>
                    <div>Ngày đặt: {order.date}</div>
                  </div>
                </div>

                <div className="order-info-grid">
                  <div className="order-info-box">
                    <strong>Thông tin Khách hàng</strong>
                    <div>Tên: {order.customer || 'Khách vãng lai'}</div>
                    <div>SĐT: {order.customerPhone || 'N/A'}</div>
                    <div>Email: {order.customerEmail || 'N/A'}</div>
                  </div>
                  <div className="order-info-box">
                    <strong>Thông tin Giao hàng & Thanh toán</strong>
                    <div>Địa chỉ: {order.shippingAddress || 'N/A'}</div>
                    <div>Thanh toán: {order.paymentMethod || 'N/A'} - {order.paymentStatus === 'PAID' ? 'Đã thanh toán' : 'Chưa thanh toán'}</div>
                  </div>
                </div>

                <table className="order-table">
                  <thead>
                    <tr>
                      <th width="5%" className="text-center">STT</th>
                      <th width="45%">Sản phẩm</th>
                      <th width="15%" className="text-right">Đơn giá</th>
                      <th width="10%" className="text-center">SL</th>
                      <th width="25%" className="text-right">Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items?.map((item, idx) => (
                      <tr key={idx}>
                        <td className="text-center">{idx + 1}</td>
                        <td>
                          <strong>{item.productName}</strong>
                          <div style={{ fontSize: '10pt', color: '#555' }}>{item.variantInfo || 'Tiêu chuẩn'}</div>
                        </td>
                        <td className="text-right">{formatCurrency(item.price)}</td>
                        <td className="text-center">{item.quantity}</td>
                        <td className="text-right">{formatCurrency(item.subtotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <table className="order-totals">
                  <tbody>
                    <tr>
                      <td>Tạm tính:</td>
                      <td>{formatCurrency(order.subtotal)}</td>
                    </tr>
                    <tr>
                      <td>Phí vận chuyển:</td>
                      <td>{formatCurrency(order.shippingFee)}</td>
                    </tr>
                    {order.discountAmount > 0 && (
                      <tr>
                        <td>Giảm giá:</td>
                        <td>-{formatCurrency(order.discountAmount)}</td>
                      </tr>
                    )}
                    <tr>
                      <td><strong>TỔNG CỘNG:</strong></td>
                      <td>{formatCurrency(order.totalAmount)}</td>
                    </tr>
                  </tbody>
                </table>
              </>
            )}

            {/* PACKING SLIP TEMPLATE */}
            {printType === 'PACKING_SLIP' && (
              <>
                <div className="order-print-header">
                  <div>
                    <div className="order-company-name">GỬI TỪ: LUMINOUS STORE</div>
                    <div>Hotline: 0123.456.789</div>
                    <div>ĐC: Kho tổng Luminous, Hà Nội</div>
                  </div>
                  <div className="order-doc-title">
                    <h1>PHIẾU GIAO HÀNG</h1>
                    <div>Mã ĐH: <strong>#{order.id}</strong></div>
                    <div className="order-barcode-placeholder">*{order.id}*</div>
                  </div>
                </div>

                <div className="order-info-box" style={{ marginBottom: '20px' }}>
                  <strong>NGƯỜI NHẬN (TO)</strong>
                  <div style={{ fontSize: '14pt', fontWeight: 'bold', marginTop: '10px' }}>{order.customer || 'Khách vãng lai'}</div>
                  <div style={{ fontSize: '12pt', marginTop: '5px' }}>SĐT: <strong>{order.customerPhone || 'N/A'}</strong></div>
                  <div style={{ fontSize: '12pt', marginTop: '5px' }}>Địa chỉ: {order.shippingAddress || 'N/A'}</div>
                </div>

                <div className="order-info-box" style={{ marginBottom: '20px' }}>
                  <strong>THÔNG TIN VẬN CHUYỂN</strong>
                  <div>Đơn vị VC: {order.shippingUnit || 'N/A'}</div>
                  <div>Mã vận đơn: <strong>{order.trackingCode || 'N/A'}</strong></div>
                  <div>Ghi chú đơn: {order.note || 'Không có ghi chú.'}</div>
                </div>

                <table className="order-table">
                  <thead>
                    <tr>
                      <th width="10%" className="text-center">STT</th>
                      <th width="75%">Sản phẩm (Tên & Phân loại)</th>
                      <th width="15%" className="text-center">SL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items?.map((item, idx) => (
                      <tr key={idx}>
                        <td className="text-center">{idx + 1}</td>
                        <td>
                          <div style={{ fontSize: '12pt', fontWeight: 'bold' }}>{item.productName}</div>
                          <div style={{ fontSize: '11pt', color: '#333' }}>{item.variantInfo || 'Tiêu chuẩn'} - SKU: {item.sku || 'N/A'}</div>
                        </td>
                        <td className="text-center" style={{ fontSize: '14pt', fontWeight: 'bold' }}>{item.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            <div className="order-footer">
              Luminous - In lúc: {printTime}
            </div>

          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default PrintOrderModal;
