import React from 'react';

export default function Badge({ status, text }) {
  const getStyle = (statusName) => {
    switch(statusName?.toLowerCase()) {
      case 'active':
      case 'paid':
      case 'completed':
        return 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20';
      case 'pending':
      case 'low stock':
      case 'processing':
        return 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
      case 'shipped':
        return 'bg-primary/10 text-primary border border-primary/20';
      case 'out of stock':
      case 'canceled':
      case 'inactive':
      case 'banned':
        return 'bg-error/10 text-error border border-error/20';
      default:
        return 'bg-surface-container-highest text-on-surface-variant';
    }
  };

  const translateStatus = (statusName) => {
    switch(statusName?.toLowerCase()) {
      case 'active': return 'Hoạt động';
      case 'paid': return 'Đã thanh toán';
      case 'unpaid': return 'Chưa thanh toán';
      case 'completed': return 'Hoàn thành';
      case 'pending': return 'Chờ xử lý';
      case 'low stock': return 'Sắp hết hàng';
      case 'processing': return 'Đang xử lý';
      case 'shipped': return 'Đang giao';
      case 'out of stock': return 'Hết hàng';
      case 'canceled': return 'Đã hủy';
      case 'inactive': return 'Ngừng HĐ';
      case 'banned': return 'Đã khóa';
      default: return statusName;
    }
  }

  const displayText = text || translateStatus(status);

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${getStyle(status)}`}>
      {displayText}
    </span>
  );
}
