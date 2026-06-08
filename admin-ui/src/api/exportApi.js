import api from "./axios";

const exportApi = {
    exportCustomers: () => {
        return api.get('/admin/export/customers', { responseType: 'blob' });
    },
    exportOrders: () => {
        return api.get('/admin/export/orders', { responseType: 'blob' });
    }
};

export default exportApi;
