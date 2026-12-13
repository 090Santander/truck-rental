import { motion } from "framer-motion";
import { CalendarClock, Clock3, Truck, UserRoundSearch, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api.js";
import GlassCard from "../components/GlassCard.jsx";
import KpiCard from "../components/KpiCard.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import { clp, fecha } from "../utils.js";
import { Cargando, Error, Titulo } from "./AdminDashboard.jsx";

export default function EmpleadoDashboard({ irA }) {
  const { user } = useAuth();
  const [d, setD] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api.dashboardEmpleado().then(setD).catch((e) => setError(e.message)); }, []);

  if (error) return <Error msg={error} />;
  if (!d) return <Cargando />;
  const k = d.kpis;

  return (
    <>
      <PageHeader kicker="Panel de operación" title={`Hola, ${user.username}`}
        subtitle="Arriendos en curso y clientes a los que conviene contactar">
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => irA("clientes")}
          className="rounded-2xl bg-gradient-to-r from-leaf to-mint px-5 py-3 text-sm font-semibold text-navy glow-leaf">
          + Registrar cliente
        </motion.button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={Clock3} label="Arriendos activos" value={k.activos} hint="sin fecha de devolución" />
        <KpiCard icon={CalendarClock} label="Arriendos este mes" value={k.arriendosMes} accent="cyan" delay={0.06} />
        <KpiCard icon={Users} label="Clientes" value={k.clientes} delay={0.12} />
        <KpiCard icon={Truck} label="Camiones" value={k.camiones} accent="cyan" delay={0.18} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-5">
        <GlassCard delay={0.22} className="p-6 xl:col-span-3">
          <Titulo t="Arriendos activos" s="Pendientes de devolución" />
          <Lista items={d.activos} activo />
          <div className="my-6 h-px bg-white/5" />
          <Titulo t="Últimos arriendos" s="Ordenados por fecha de inicio" />
          <Lista items={d.ultimos} />
        </GlassCard>

        <GlassCard delay={0.3} className="p-6 xl:col-span-2">
          <div className="mb-5 flex items-start gap-3">
            <div className="rounded-2xl bg-gradient-to-br from-cyan-400/30 to-sky-900/10 p-3 text-cyan-300"><UserRoundSearch size={22} /></div>
            <div>
              <h3 className="text-lg font-semibold text-white">Clientes bajo el promedio</h3>
              <p className="text-xs text-mist/45">
                {d.bajoPromedio.total} clientes con menos de {String(d.bajoPromedio.promedio).replace(".", ",")} arriendos · R4 del informe
              </p>
            </div>
          </div>
          <div className="space-y-2">
            {d.bajoPromedio.clientes.map((c, i) => (
              <motion.div key={c.nombre} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 + i * 0.06 }}
                className="flex items-center justify-between rounded-2xl bg-white/[0.03] px-4 py-3">
                <span className="text-sm text-white">{c.nombre}</span>
                <span className="rounded-full bg-cyan-400/10 px-2.5 py-0.5 text-xs text-cyan-200">{c.total} arriendo{c.total === 1 ? "" : "s"}</span>
              </motion.div>
            ))}
            {d.bajoPromedio.clientes.length === 0 && <p className="text-sm text-mist/50">Todos los clientes están sobre el promedio.</p>}
          </div>
        </GlassCard>
      </div>
    </>
  );
}

function Lista({ items, activo }) {
  if (!items.length) return <p className="text-sm text-mist/50">Sin registros.</p>;
  return (
    <div className="space-y-2">
      {items.map((a, i) => (
        <motion.div key={a.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.04 }}
          className="grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-2xl px-3 py-2.5 transition hover:bg-white/[0.04]">
          <span className={`relative flex h-2.5 w-2.5 ${activo ? "" : "opacity-40"}`}>
            {activo && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-leaf opacity-60" />}
            <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${activo ? "bg-leaf" : "bg-mist"}`} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm text-white">{a.cliente}</p>
            <p className="text-xs text-mist/45">{fecha(a.fechaInicio)} · {a.dias} día{a.dias === 1 ? "" : "s"} · {clp(a.valorDia)}/día</p>
          </div>
          <span className="rounded-md border border-white/15 px-2 py-0.5 font-mono text-xs text-mist/80">{a.patente}</span>
        </motion.div>
      ))}
    </div>
  );
}
