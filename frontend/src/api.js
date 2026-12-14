// Cliente HTTP: todas las llamadas pasan por el API Gateway y llevan HTTP Basic
const BASE = "/api";
const KEY = "truckrental.session";

export const session = {
  get: () => {
    try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; }
  },
  set: (s) => sessionStorage.setItem(KEY, JSON.stringify(s)),
  clear: () => sessionStorage.removeItem(KEY),
};

export const basic = (user, pass) => "Basic " + btoa(unescape(encodeURIComponent(`${user}:${pass}`)));

async function request(path, options = {}, token) {
  const auth = token || session.get()?.token;
  const res = await fetch(BASE + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(auth ? { Authorization: auth } : {}),
      ...(options.headers || {}),
    },
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && !token) window.dispatchEvent(new Event("auth:expired"));
    const campos = data?.fieldErrors?.map((f) => f.message).join(" · ");
    const err = new Error(campos || data?.message || `Error ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

const qs = (params) => {
  const p = new URLSearchParams(Object.entries(params || {}).filter(([, v]) => v));
  const s = p.toString();
  return s ? "?" + s : "";
};

export const api = {
  me: (token) => request("/auth/me", {}, token),
  dashboardAdmin: () => request("/dashboard/admin"),
  dashboardEmpleado: () => request("/dashboard/empleado"),
  camiones: (filtros) => request("/camiones" + qs(filtros)),
  tipos: () => request("/camiones/tipos"),
  marcas: () => request("/camiones/marcas"),
  clientes: (filtros) => request("/clientes" + qs(filtros)),
  crearCliente: (c) => request("/clientes", { method: "POST", body: JSON.stringify(c) }),
  actualizarCliente: (id, c) => request(`/clientes/${id}`, { method: "PUT", body: JSON.stringify(c) }),
  eliminarCliente: (id) => request(`/clientes/${id}`, { method: "DELETE" }),
  // Oracle PL/SQL (microservicio reportes)
  oDemanda: () => request("/oracle/demanda"),
  oCategorias: () => request("/oracle/categorias"),
  oMenosPromedio: () => request("/oracle/clientes-menos-promedio"),
  oAuditoria: () => request("/oracle/auditoria"),
  oPromedio: () => request("/oracle/promedio-arriendos"),
  oLog: () => request("/oracle/log"),
  oTarifa: (patente, valor) => request(`/oracle/camiones/${patente}/tarifa`, { method: "PUT", body: JSON.stringify({ valor }) }),
};
