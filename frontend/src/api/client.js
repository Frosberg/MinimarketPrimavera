const API_URL = import.meta.env.DEV
  ? ""
  : (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

async function apiFetch(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    if (
      response.status === 401 &&
      !path.startsWith("/api/auth/login") &&
      !path.startsWith("/api/auth/me") &&
      !path.startsWith("/api/auth/logout")
    ) {
      window.dispatchEvent(new Event("auth:session-expired"));
    }
    const error = new Error(data?.error || `Error ${response.status} en la solicitud`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const formatPEN = (amount) =>
  `S/. ${(Number(amount) || 0).toFixed(2)}`;

export const api = {
  login: (username, password) =>
    apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  logout: () =>
    apiFetch("/api/auth/logout", {
      method: "POST",
    }),

  getMe: () => apiFetch("/api/auth/me"),

  getAdminResumen: () => apiFetch("/api/admin/resumen"),

  getVendedores: () => apiFetch("/api/admin/vendedores"),

  crearVendedor: (payload) =>
    apiFetch("/api/admin/vendedores", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  actualizarVendedor: (vendedorId, payload) =>
    apiFetch(`/api/admin/vendedores/${vendedorId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  cambiarPasswordVendedor: (vendedorId, password) =>
    apiFetch(`/api/admin/vendedores/${vendedorId}/password`, {
      method: "POST",
      body: JSON.stringify({ password }),
    }),

  getProductos: ({ q = "", categoria = "Todos" } = {}) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (categoria && categoria !== "Todos") params.set("categoria", categoria);
    const qs = params.toString();
    return apiFetch(`/api/productos${qs ? `?${qs}` : ""}`);
  },

  getNextSaleNumber: () => apiFetch("/api/ventas/next-number"),

  getVentas: ({ metodo = "Todas", q = "", fecha = "" } = {}) => {
    const params = new URLSearchParams();
    if (metodo && metodo !== "Todas") params.set("metodo", metodo);
    if (q) params.set("q", q);
    if (fecha) params.set("fecha", fecha);
    const qs = params.toString();
    return apiFetch(`/api/ventas${qs ? `?${qs}` : ""}`);
  },

  createVenta: (payload) =>
    apiFetch("/api/ventas", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  anularVenta: (ventaId, motivo) =>
    apiFetch(`/api/ventas/${ventaId}/anular`, {
      method: "POST",
      body: JSON.stringify({ motivo }),
    }),

  getCierreResumen: () => apiFetch("/api/cierre/resumen"),

  registrarCierre: (payload) =>
    apiFetch("/api/cierre", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};