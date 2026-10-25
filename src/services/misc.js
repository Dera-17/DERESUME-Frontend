import { api } from "./api";

export const templatesService = {
  list: () => api.get("/api/templates"),
  get: (id) => api.get(`/api/templates/${id}`),
};

export const coverLettersService = {
  list: () => api.get("/api/cover-letters"),
  create: (payload) => api.post("/api/cover-letters", payload),
  get: (id) => api.get(`/api/cover-letters/${id}`),
  update: (id, payload) => api.put(`/api/cover-letters/${id}`, payload),
  remove: (id) => api.delete(`/api/cover-letters/${id}`),
  duplicate: (id) => api.post(`/api/cover-letters/${id}/duplicate`, {}),
};

export const notificationsService = {
  list: (unreadOnly = false) => api.get(`/api/notifications${unreadOnly ? "?unread_only=true" : ""}`),
  unreadCount: () => api.get("/api/notifications/unread-count"),
  markRead: (id) => api.put(`/api/notifications/${id}/read`, {}),
  markAllRead: () => api.put("/api/notifications/read-all", {}),
};

export const dashboardService = {
  overview: () => api.get("/api/dashboard"),
  analytics: () => api.get("/api/analytics"),
  billing: () => api.get("/api/billing"),
};

export const supportService = {
  listMyTickets: () => api.get("/api/support/tickets"),
  createTicket: (payload) => api.post("/api/support/tickets", payload),
  getTicket: (id) => api.get(`/api/support/tickets/${id}`),
  listMessages: (id) => api.get(`/api/support/tickets/${id}/messages`),
  addMessage: (id, message) => api.post(`/api/support/tickets/${id}/messages`, { message }),
};

export const aiService = {
  status: () => api.get("/api/ai/status"),
  generateSummary: (payload) => api.post("/api/ai/generate-summary", payload),
  improveBullet: (text) => api.post("/api/ai/improve-bullet", { text }),
  suggestSkills: (jobTitle) => api.post("/api/ai/suggest-skills", { job_title: jobTitle }),
  matchJob: (payload) => api.post("/api/ai/match-job", payload),
  generateCoverLetter: (payload) => api.post("/api/ai/generate-cover-letter", payload),
  generateCoverLetterFromResume: (payload) => api.post("/api/cover-letters/generate-ai", payload),
};

export const plansService = {
  list: () => api.get("/api/plans"),
};

export const usersService = {
  uploadAvatar(file) {
    const form = new FormData();
    form.append("file", file);
    return api.postForm("/api/users/me/avatar", form);
  },
  removeAvatar: () => api.delete("/api/users/me/avatar"),
  listSessions: () => api.get("/api/users/me/sessions"),
  revokeSession: (id) => api.delete(`/api/users/me/sessions/${id}`),
  activity: () => api.get("/api/users/me/activity"),
};
