import { motion } from "framer-motion";
import { Banknote, FileText, Truck, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Area, AreaChart, Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "../api.js";
import GlassCard from "../components/GlassCard.jsx";
import KpiCard from "../components/KpiCard.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { clp } from "../utils.js";
import { AXIS, GlassTooltip, MES, PALETTE } from "./charts.jsx";

export default function AdminDashboard() {
  const [d, setD] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api.dashboardAdmin().then(setD).catch((e) => setError(e.message)); }, []);

  if (error) return <Error msg={error} />;
  if (!d) return <Cargando />;

  const k = d.kpis;
  const meses = d.arriendosPorMes.map((m) => ({ ...m, label: MES(m.mes) }));

  return (
    <>
      <PageHeader kicker="Panel del administrador" title="Visión general del negocio"
        subtitle="Indicadores calculados con agregaciones de MongoDB sobre la base truck_rental" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={Users} label="Clientes" value={k.clientes} hint="colección clientes" delay={0} />
        <KpiCard icon={Truck} label="Camiones en la flota" value={k.camiones} hint="colección camiones" delay={0.06} accent="cyan" />
        <KpiCard icon={FileText} label="Arriendos registrados" value={k.arriendos} hint="colección arriendos" delay={0.12} />
        <KpiCard icon={Banknote} label="Ingresos estimados" value={k.ingresos} format={clp} hint="valor diario × días" delay={0.18} accent="cyan" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <GlassCard delay={0.2} className="p-6 xl:col-span-2">
          <Titulo t="Arriendos por mes" s="Últimos 12 meses" />
          <div className="h-72">
            <ResponsiveContainer>
              <AreaChart data={meses} margin={{ left: -20, right: 8, top: 10 }}>
                <defs>
                  <linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00ED64" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="#00ED64" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" {...AXIS} />
                <YAxis allowDecimals={false} {...AXIS} />
                <Tooltip content={<GlassTooltip />} cursor={{ stroke: "rgba(0,237,100,0.3)" }} />
                <Area type="monotone" dataKey="total" name="Arriendos" stroke="#00ED64" strokeWidth={3} fill="url(#gArea)" animationDuration={1400} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard delay={0.26} className="p-6">
          <Titulo t="Clientes por categoría" s="Catálogo embebido en cada documento" />
          <div className="relative h-56">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={d.clientesPorCategoria} dataKey="value" nameKey="label" innerRadius="62%" outerRadius="92%" paddingAngle={4} stroke="none" animationDuration={1200}>
                  {d.clientesPorCategoria.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                </Pie>
                <Tooltip content={<GlassTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div><p className="text-3xl font-semibold text-white">{k.clientes}</p><p className="text-xs text-mist/50">clientes</p></div>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
            {d.clientesPorCategoria.map((c, i) => (
              <span key={c.label} className="flex items-center gap-1.5 text-xs text-mist/70">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />{c.label} · {c.value}
              </span>
            ))}
          </div>
        </GlassCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <GlassCard delay={0.32} className="p-6">
          <Titulo t="Camiones más arrendados" s="$group + $lookup a la colección camiones" />
          <div className="space-y-4">
            {d.topCamiones.map((c, i) => {
              const max = d.topCamiones[0]?.total || 1;
              return (
                <div key={c.patente}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-xs text-leaf">#{i + 1}</span>
                      <span className="rounded-md border border-white/15 px-2 py-0.5 font-mono text-xs text-white">{c.patente}</span>
                      <span className="text-mist/70">{c.marca} · {c.tipo}</span>
                    </span>
                    <span className="font-semibold text-white">{c.total}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/5">
                    <motion.div className="h-full rounded-full bg-gradient-to-r from-forest to-leaf"
                      initial={{ width: 0 }} animate={{ width: `${(c.total / max) * 100}%` }} transition={{ duration: 1.1, delay: 0.4 + i * 0.08 }} />
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>

        <GlassCard delay={0.38} className="p-6">
          <Titulo t="Flota por tipo" s="Campo embebido tipo.nombre" />
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={d.flotaPorTipo} layout="vertical" margin={{ left: 10, right: 20 }}>
                <XAxis type="number" allowDecimals={false} {...AXIS} />
                <YAxis type="category" dataKey="label" width={150} {...AXIS} />
                <Tooltip content={<GlassTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                <Bar dataKey="value" name="Camiones" radius={[0, 10, 10, 0]} animationDuration={1200}>
                  {d.flotaPorTipo.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>
    </>
  );
}

export const Titulo = ({ t, s }) => (
  <div className="mb-5">
    <h3 className="text-lg font-semibold text-white">{t}</h3>
    {s && <p className="text-xs text-mist/45">{s}</p>}
  </div>
);

export const Cargando = () => (
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {Array.from({ length: 8 }).map((_, i) => <div key={i} className={`skeleton rounded-3xl ${i < 4 ? "h-36" : "h-72 sm:col-span-2"}`} />)}
  </div>
);

export const Error = ({ msg }) => (
  <GlassCard className="border-red-400/30 p-6 text-red-300">No se pudo cargar el dashboard: {msg}</GlassCard>
);
