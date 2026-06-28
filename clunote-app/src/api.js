export const getAuthToken = () => localStorage.getItem("clunote_token");

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem("clunote_token", token);
  } else {
    localStorage.removeItem("clunote_token");
  }
};

export const clearAuth = () => {
  localStorage.removeItem("clunote_user");
  localStorage.removeItem("clunote_token");
};

export const authHeaders = (headers = {}) => {
  const token = getAuthToken();

  return {
    ...headers,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const authFetch = (url, options = {}) => fetch(url, {
  ...options,
  credentials: "include",
  headers: authHeaders(options.headers),
});
