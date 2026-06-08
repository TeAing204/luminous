import api from './axios';

/**
 * Lấy tổng hợp thống kê dashboard.
 * @param {string|null} from  - "YYYY-MM-DD" hoặc null
 * @param {string|null} to    - "YYYY-MM-DD" hoặc null
 */
export const getDashboardSummary = (from = null, to = null) => {
  const params = {};
  if (from) params.from = from;
  if (to)   params.to   = to;
  return api.get('/admin/dashboard/summary', { params });
};
