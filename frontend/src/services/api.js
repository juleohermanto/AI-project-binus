// src/services/api.js
const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api/v1';

// Access token kept in memory. Seed it from .env during local dev.
let accessToken = import.meta.env.VITE_DEV_TOKEN ?? null;

export function setAccessToken(token) {
  accessToken = token;
}

// Carries the backend's { code, message, details } error envelope.
export class ApiError extends Error {
  constructor(message, { status, code, details } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiFetch(path, { method = 'GET', body, auth = true, headers } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    credentials: 'include',
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(auth && accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    // non-JSON response
  }

  if (!res.ok) {
    const err = payload?.error ?? {};
    throw new ApiError(err.message ?? `Request failed (${res.status})`, {
      status: res.status,
      code: err.code,
      details: err.details,
    });
  }

  return payload; // { data, meta? }
}