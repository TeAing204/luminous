import api from "./axios";

const auditLogApi = {
    getAll: (params) => {
        return api.get('/admin/audit-logs', { params });
    }
};

export default auditLogApi;
