import { api } from "./api";

export const adminService = {
  listUsers: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/api/admin/users${qs ? `?${qs}` : ""}`);
  },
  getUser: (id) => api.get(`/api/admin/users/${id}`),
  setUserStatus: (id, status) => api.put(`/api/admin/users/${id}/status`, { status }),
  setUserRole: (id, role) => api.put(`/api/admin/users/${id}/role`, { role }),
  deleteUser: (id) => api.delete(`/api/admin/users/${id}`),

  listResumes: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/api/admin/resumes${qs ? `?${qs}` : ""}`);
  },
  deleteResume: (id) => api.delete(`/api/admin/resumes/${id}`),

  listSubscriptions: () => api.get("/api/admin/subscriptions"),
  listPayments: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/api/admin/payments${qs ? `?${qs}` : ""}`);
  },

  analytics: () => api.get("/api/admin/analytics"),
  activity: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/api/admin/activity${qs ? `?${qs}` : ""}`);
  },

  listAnnouncements: () => api.get("/api/admin/announcements"),
  createAnnouncement: (payload) => api.post("/api/admin/announcements", payload),

  listTemplates: () => api.get("/api/admin/templates"),
  createTemplate: (payload) => api.post("/api/admin/templates", payload),
  updateTemplate: (id, payload) => api.put(`/api/admin/templates/${id}`, payload),
  deleteTemplate: (id) => api.delete(`/api/admin/templates/${id}`),

  listTickets: (statusFilter) => api.get(`/api/admin/support/tickets${statusFilter ? `?status_filter=${statusFilter}` : ""}`),
  updateTicket: (id, payload) => api.put(`/api/admin/support/tickets/${id}`, payload),
};
