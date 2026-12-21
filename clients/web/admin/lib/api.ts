export type FieldErrors = Record<string, string[] | string>;

export class ApiError extends Error {
  status: number;
  fields: FieldErrors;

  constructor(message: string, status: number, fields: FieldErrors = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

const ACCESS_KEY = "summate-admin-access";
const REFRESH_KEY = "summate-admin-refresh";

export function getToken() {
  try {
    return typeof window === "undefined" ? null : localStorage.getItem(ACCESS_KEY);
  } catch {
    return null;
  }
}

export function setTokens(access: string | null, refresh?: string | null) {
  try {
    if (access) {
      localStorage.setItem(ACCESS_KEY, access);
      if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
    } else {
      localStorage.removeItem(ACCESS_KEY);
      localStorage.removeItem(REFRESH_KEY);
    }
  } catch {}
}

async function refreshAccess() {
  let refresh: string | null = null;
  try {
    refresh = localStorage.getItem(REFRESH_KEY);
  } catch {}
  if (!refresh) return false;
  const res = await fetch("/api/auth/refresh/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  }).catch(() => null);
  const json = await res?.json().catch(() => null);
  if (!res?.ok || !json?.success) return false;
  setTokens(json.data.access);
  return true;
}

function errorFields(errors: unknown): FieldErrors {
  if (!errors || typeof errors !== "object" || Array.isArray(errors)) return {};
  return errors as FieldErrors;
}

export async function api<T = unknown>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const send = () => {
    const token = getToken();
    return fetch(`/api${path}`, {
      method: options.method ?? "GET",
      headers: {
        ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  };

  let res = await send();
  if (res.status === 401 && path !== "/auth/login/") {
    if (await refreshAccess()) res = await send();
    if (res.status === 401) {
      setTokens(null);
      if (typeof window !== "undefined") window.location.href = "/login";
    }
  }

  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new ApiError(json?.message ?? `Request failed (${res.status})`, res.status, errorFields(json?.errors));
  }
  return json.data as T;
}

export function firstError(err: unknown): string {
  if (err instanceof ApiError) {
    const first = Object.values(err.fields)[0];
    if (Array.isArray(first) && first[0]) return first[0];
    if (typeof first === "string") return first;
    return err.message;
  }
  return err instanceof Error ? err.message : "Something went wrong.";
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
