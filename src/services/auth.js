import { api, setTokens, clearTokens } from "./api";

export const authService = {
  async register({ firstName, lastName, email, password }) {
    const data = await api.post(
      "/api/auth/register",
      { first_name: firstName, last_name: lastName, email, password },
      { auth: false }
    );
    setTokens(data.access_token, data.refresh_token);
    return data;
  },

  async login({ email, password }) {
    const data = await api.post("/api/auth/login", { email, password }, { auth: false });
    setTokens(data.access_token, data.refresh_token);
    return data;
  },

  async logout() {
    try {
      await api.post("/api/auth/logout", {});
    } finally {
      clearTokens();
    }
  },

  forgotPassword(email) {
    return api.post("/api/auth/forgot-password", { email }, { auth: false });
  },

  resetPassword(token, newPassword) {
    return api.post("/api/auth/reset-password", { token, new_password: newPassword }, { auth: false });
  },

  changePassword(currentPassword, newPassword) {
    return api.post("/api/auth/change-password", {
      current_password: currentPassword,
      new_password: newPassword,
    });
  },

  verifyEmail(token) {
    return api.post("/api/auth/verify-email", { token }, { auth: false });
  },

  me() {
    return api.get("/api/auth/me");
  },
};
