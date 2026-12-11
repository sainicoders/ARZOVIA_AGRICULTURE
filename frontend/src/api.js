import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const api = axios.create({ baseURL, withCredentials: true });
let csrfToken = "";
let csrfRequest;

if (typeof window !== "undefined") {
  localStorage.removeItem("token");
}

api.interceptors.request.use(async (config) => {
  const method = String(config.method || "get").toLowerCase();
  if (!["post", "put", "patch", "delete"].includes(method)) return config;

  if (!csrfToken) {
    csrfRequest ||= axios.get(`${baseURL.replace(/\/$/, "")}/auth/csrf`, { withCredentials: true })
      .then((response) => {
        csrfToken = response.data.csrfToken;
        return csrfToken;
      })
      .finally(() => { csrfRequest = undefined; });
    await csrfRequest;
  }
  config.headers["X-CSRF-Token"] = csrfToken;
  return config;
});

export default api;
