// Thin fetch wrapper. Demo mode (no VITE_API_URL) never calls the network.
import { API_URL } from "@/config/env";

export const hasApi = !!API_URL;

const KEY = "bt_token";
export const setToken = (t) => {
  try {
    t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY);
  } catch {
    /* storage blocked */
  }
};
const getToken = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

async function request(path, method = "GET", body) {
  const token = getToken();
  const res = await fetch(API_URL + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token && !path.startsWith("/auth/")) {
    setToken(null);
    window.dispatchEvent(new Event("bt:unauth")); // StoreProvider signs the user out
  }
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}

export const api = {
  get: (p) => request(p),
  post: (p, b) => request(p, "POST", b),
  put: (p, b) => request(p, "PUT", b),
  del: (p) => request(p, "DELETE"),
};
