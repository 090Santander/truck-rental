// Estilos compartidos para los gráficos de recharts en tema oscuro
export const AXIS = { stroke: "rgba(232,237,235,0.35)", fontSize: 12, tickLine: false, axisLine: false };
export const PALETTE = ["#00ED64", "#22d3ee", "#b6f5cf", "#00684A", "#fbbf24", "#a78bfa"];

export function GlassTooltip({ active, payload, label, money }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl px-3 py-2 text-xs">
      {label && <p className="mb-1 text-mist/60">{label}</p>}
      {payload.map((p) => (
        <p key={p.dataKey} className="font-semibold text-white">
          {p.name}: {money ? "$" + Math.round(p.value).toLocaleString("es-CL") : p.value}
        </p>
      ))}
    </div>
  );
}

export const MES = (m) => {
  const [y, mm] = m.split("-");
  return ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"][Number(mm) - 1] + " " + y.slice(2);
};
