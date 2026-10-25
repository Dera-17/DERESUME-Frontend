const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

function getTokens() {
  return {
    access: localStorage.getItem("deresume_access_token"),
    refresh: localStorage.getItem("deresume_refresh_token"),
  };
}

export function setTokens(access, refresh) {
  localStorage.setItem("deresume_access_token", access);
  if (refresh) localStorage.setItem("deresume_refresh_token", refresh);
}

export function clearTokens() {
  localStorage.removeItem("deresume_access_token");
  localStorage.removeItem("deresume_refresh_token");
}

export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

async function refreshAccessToken() {
  const { refresh } = getTokens();
  if (!refresh) return false;
  try {
    const res = await fetch(`${API_URL}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refresh }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    setTokens(data.access_token, data.refresh_token);
    return true;
  } catch {
    return false;
  }
}

async function request(path, { method = "GET", body, auth = true, isForm = false, raw = false } = {}) {
  const headers = {};
  if (!isForm) headers["Content-Type"] = "application/json";

  if (auth) {
    const { access } = getTokens();
    if (access) headers["Authorization"] = `Bearer ${access}`;
  }

  const doFetch = () =>
    fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    });

  let res = await doFetch();

  if (res.status === 401 && auth) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      const { access } = getTokens();
      headers["Authorization"] = `Bearer ${access}`;
      res = await doFetch();
    } else {
      clearTokens();
    }
  }

  if (raw) return res;

  if (!res.ok) {
    let detail = "Something went wrong. Please try again.";
    let errors = null;
    try {
      const data = await res.json();
      detail = data.detail || detail;
      errors = data.errors || null;
    } catch {
      // response wasn't JSON
    }
    throw new ApiError(detail, res.status, errors);
  }

  if (res.status === 204) return null;
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return res.json();
  }
  return res;
}

export async function download(path, filename="download") { const res=await request(path,{method:"GET",raw:true}); if(!res.ok){let message="Download failed.";try{const data=await res.json();message=data.detail||message;}catch{} throw new ApiError(message,res.status);} const blob=await res.blob();const url=window.URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();window.URL.revokeObjectURL(url); }

export const api = {
  get: (path, opts) => request(path, { ...opts, method: "GET" }),
  post: (path, body, opts) => request(path, { ...opts, method: "POST", body }),
  put: (path, body, opts) => request(path, { ...opts, method: "PUT", body }),
  delete: (path, opts) => request(path, { ...opts, method: "DELETE" }),
  postForm: (path, formData, opts) => request(path, { ...opts, method: "POST", body: formData, isForm: true }),
};

export { API_URL, getTokens };
