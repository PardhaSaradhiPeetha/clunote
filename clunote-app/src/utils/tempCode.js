export const TEMP_CODE_REGEX = /^[a-z0-9]{6}$/i;

export const createTempId = () => Math.random().toString(36).slice(2, 8);

export const getTempCodeFromPath = (path = window.location.pathname) => {
  const match = path.match(/^\/temp\/([a-z0-9]{6})$/i);
  return match?.[1]?.toLowerCase() || null;
};

export const setTempPath = (code, mode = "replace") => {
  const method = mode === "push" ? "pushState" : "replaceState";
  window.history[method]({}, "", `/temp/${code}`);
};
