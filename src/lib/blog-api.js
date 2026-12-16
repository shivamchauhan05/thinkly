import { POSTS } from "./blog-data";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const tokenKey = (role) => `thinkly_${role}_token`;

export function getToken(role = "admin") {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(tokenKey(role));
}

export function setToken(token, role = "admin") {
  if (!token) throw new Error("Login response did not include a session");
  window.localStorage.setItem(tokenKey(role), token);
}

export function clearToken(role = "admin") {
  window.localStorage.removeItem(tokenKey(role));
}

export function isAuthError(error) {
  return error?.status === 401 || error?.status === 403;
}

async function parseResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}

export async function publicRequest(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    cache: "no-store",
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  return parseResponse(res);
}

export async function portalRequest(role, path, options = {}) {
  const token = getToken(role);
  return publicRequest(path, {
    ...options,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
}

export function adminRequest(path, options) {
  return portalRequest("admin", path, options);
}

export const INTERN_POSTS_API = "/api/posts/intern/owned";

export async function uploadImage(file, role = "admin") {
  const token = getToken(role);
  const payload = new FormData();
  payload.append("file", file);

  const res = await fetch(`${API_URL}/api/uploads`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: payload,
  });
  return parseResponse(res);
}

export async function fetchPosts() {
  try {
    return await publicRequest("/api/posts");
  } catch {
    return POSTS;
  }
}

export async function fetchPostBySlug(slug) {
  try {
    return await publicRequest(`/api/posts/${encodeURIComponent(slug)}`);
  } catch (error) {
    if (error.status === 404) return null;
    return POSTS.find((post) => post.slug === slug) || null;
  }
}
