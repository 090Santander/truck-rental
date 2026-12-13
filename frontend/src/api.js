// Cliente HTTP mínimo: todas las llamadas pasan por el API Gateway
const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const campos = data?.fieldErrors?.map((f) => f.message).join(" · ");
    const msg = campos || data?.message || `Error ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

const qs = (params) => {
  const p = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
  const s = p.toString();
  return s ? "?" + s : "";
};

export const api = {
  camiones: (filtros) => request("/camiones" + qs(filtros)),
  tipos: () => request("/camiones/tipos"),
  marcas: () => request("/camiones/marcas"),
  clientes: (filtros) => request("/clientes" + qs(filtros)),
  crearCliente: (c) => request("/clientes", { method: "POST", body: JSON.stringify(c) }),
  actualizarCliente: (id, c) => request(`/clientes/${id}`, { method: "PUT", body: JSON.stringify(c) }),
  eliminarCliente: (id) => request(`/clientes/${id}`, { method: "DELETE" }),
};

export const clp = (n) =>
  n == null ? "—" : "$" + Math.round(n).toLocaleString("es-CL");
