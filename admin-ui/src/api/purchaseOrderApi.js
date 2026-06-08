import api from "./axios";

const purchaseOrderApi = {
    getAll: (params) => {
        return api.get('/admin/purchase-orders', { params });
    },
    getById: (id) => {
        return api.get(`/admin/purchase-orders/${id}`);
    },
    create: (data) => {
        return api.post('/admin/purchase-orders', data);
    },
    updateStatus: (id, status) => {
        return api.patch(`/admin/purchase-orders/${id}/status?status=${status}`);
    }
};

export default purchaseOrderApi;
