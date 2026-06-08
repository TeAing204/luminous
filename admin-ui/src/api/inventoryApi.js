import api from './axios';

const inventoryApi = {
  getLogs: (params) => api.get('/admin/inventory/logs', { params }),
};

export default inventoryApi;
