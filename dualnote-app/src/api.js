const configuredApiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");

export const API_URL = configuredApiUrl || window.location.origin;

export const apiUrl = (path) => {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
};

const jsonHeaders = { "Content-Type": "application/json" };

export const getAuthToken = () => localStorage.getItem("dualnote_token");

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem("dualnote_token", token);
  } else {
    localStorage.removeItem("dualnote_token");
  }
};

export const clearAuth = () => {
  localStorage.removeItem("dualnote_user");
  localStorage.removeItem("dualnote_token");
};

export const authHeaders = (headers = {}) => {
  const token = getAuthToken();

  return {
    ...headers,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const apiFetch = (url, options = {}) => fetch(apiUrl(url), {
  ...options,
  credentials: "include",
  headers: options.headers,
});

export const jsonFetch = (url, options = {}) => apiFetch(url, {
  ...options,
  headers: {
    ...jsonHeaders,
    ...options.headers,
  },
});

export const authFetch = (url, options = {}) => apiFetch(url, {
  ...options,
  headers: authHeaders(options.headers),
});

export const authJsonFetch = (url, options = {}) => authFetch(url, {
  ...options,
  headers: {
    ...jsonHeaders,
    ...options.headers,
  },
});

export const postJson = (url, body, options = {}) => jsonFetch(url, {
  ...options,
  method: options.method || "POST",
  body: JSON.stringify(body),
});

export const authPostJson = (url, body, options = {}) => authJsonFetch(url, {
  ...options,
  method: options.method || "POST",
  body: JSON.stringify(body),
});
