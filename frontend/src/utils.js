export const clp = (n) => (n == null ? "—" : "$" + Math.round(n).toLocaleString("es-CL"));

export const fecha = (d) =>
  d ? new Date(d).toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }) : "—";

const IMG = {
  trailer: "/img/camiones/trailer.png",
  "frigorífico": "/img/camiones/frigorifico.png",
  frigorifico: "/img/camiones/frigorifico.png",
  tradicional: "/img/camiones/tradicional.png",
  "3/4": "/img/camiones/tres-cuartos.png",
  tolva: "/img/camiones/tolva.png",
};

/** Usa la imagen guardada en el documento; si no tiene (datos del EP3), elige una por tipo. */
export function imagenCamion(c) {
  if (c?.imagen) return c.imagen;
  const t = (c?.tipo?.nombre || "").toLowerCase();
  const k = Object.keys(IMG).find((key) => t.includes(key));
  return IMG[k] || IMG.trailer;
}

export const ROLES = {
  ADMIN: { label: "Administrador", color: "from-leaf to-mint text-navy" },
  EMPLEADO: { label: "Empleado", color: "from-sky-400 to-cyan-200 text-navy" },
  CLIENTE: { label: "Cliente", color: "from-amber-300 to-yellow-100 text-navy" },
};

export const nombreCompleto = (n) =>
  [n?.primer, n?.segundo, n?.apPaterno, n?.apMaterno].filter(Boolean).join(" ");
