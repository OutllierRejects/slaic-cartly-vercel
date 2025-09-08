// src/api/shopping.js

// Default to backend API URL. In production, set VITE_API_BASE in Vercel env vars.
const API_BASE =
  import.meta.env.VITE_API_BASE?.replace(/\/$/, "") || "http://localhost:8000";

/** Generic JSON request helper with timeout */
async function request(path, { method = "GET", body, headers } = {}, timeoutMs = 20000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const url = `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;

    const res = await fetch(url, {
      method,
      headers: {
        ...(body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...headers,
      },
      body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const text = await res.text();
    let json;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = { raw: text };
    }

    if (!res.ok) {
      const msg = json?.message || json?.detail || `HTTP ${res.status}`;
      throw new Error(msg);
    }
    return json;
  } finally {
    clearTimeout(timeout);
  }
}

/** Health check */
export function apiHealth() {
  return request("/api/health");
}

/** Process a text + optional items list */
export function processText({ text, items } = {}) {
  return request("/api/process", { method: "POST", body: { text, items } });
}

/** Process an image file (multipart) */
export function processImage(file) {
  const fd = new FormData();
  fd.append("file", file);
  return request("/api/process-image", { method: "POST", body: fd });
}

/** Execute a previously returned "plan" */
export function executeOrder(plan) {
  return request("/api/execute-order", { method: "POST", body: { plan } });
}

/* ---------- Normalize backend data ---------- */
export function normalizeToSupplierCards(data) {
  const candidates =
    data?.suppliers || data?.results || (Array.isArray(data) ? data : null);

  if (!Array.isArray(candidates)) return [];

  return candidates.map((s, i) => ({
    id: s.id ?? `${i}`,
    name: s.name ?? s.title ?? "Unknown Supplier",
    rating: Number(s.rating ?? s.score ?? 4.2),
    city: s.city ?? s.location?.city ?? "—",
    country: s.country ?? s.location?.country ?? "—",
    priceMin: Number(s.priceMin ?? s.price?.min ?? 0),
    priceMax: Number(s.priceMax ?? s.price?.max ?? 0),
    leadMin: Number(s.leadMin ?? s.lead_time?.min ?? 3),
    leadMax: Number(s.leadMax ?? s.lead_time?.max ?? 14),
    respMinH: Number(s.responseHours?.min ?? 2),
    respMaxH: Number(s.responseHours?.max ?? 24),
    moq: Number(s.moq ?? s.minimum_order ?? 100),
    certs: s.certs ?? s.certifications ?? [],
    specs: s.specs ?? s.specialties ?? [],
  }));
}

/* ---------- Drop-in replacement for mock ---------- */
export async function searchSuppliers(query, filters, sort) {
  try {
    const res = await processText({ text: query, items: null });
    const list = normalizeToSupplierCards(res?.data);

    if (sort?.by === "rating") {
      list.sort((a, b) => (sort.dir === "asc" ? a.rating - b.rating : b.rating - a.rating));
    } else if (sort?.by === "price") {
      list.sort((a, b) =>
        sort.dir === "asc" ? (a.priceMin ?? 0) - (b.priceMin ?? 0) : (b.priceMin ?? 0) - (a.priceMin ?? 0)
      );
    } else if (sort?.by === "lead") {
      list.sort((a, b) =>
        sort.dir === "asc" ? (a.leadMin ?? 0) - (b.leadMin ?? 0) : (b.leadMin ?? 0) - (a.leadMin ?? 0)
      );
    }

    return list;
  } catch (err) {
    console.error("[api/shopping.searchSuppliers] error:", err);
    return [];
  }
}
