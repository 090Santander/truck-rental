import { motion } from "framer-motion";
import { Database, History, Lock, Play, RefreshCw, ScrollText, ShieldAlert, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../auth/AuthContext.jsx";
import GlassCard from "../components/GlassCard.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Toast from "../components/Toast.jsx";
import { clp } from "../utils.js";

const CLASE = {
  Alta: "from-leaf to-mint text-navy",
  Media: "from-cyan-400 to-cyan-200 text-navy",
  Baja: "from-amber-300 to-yellow-100 text-navy",
  "Sin Demanda": "from-slate-500 to-slate-400 text-white",
};

// Colores de la bitácora LOG_PROCESO según quién escribió la fila
const TIPO = {
  SENTENCIA: "bg-violet-400/15 text-violet-200",
  PROCEDIMIENTO: "bg-cyan-400/10 text-cyan-200",
};

const Obj = ({ children }) => (
  <code className="rounded-md bg-leaf/10 px-2 py-0.5 font-mono text-[11px] text-leaf">{children}</code>
);

export default function Oracle() {
  const { hasRole } = useAuth();
  const esAdmin = hasRole("ADMIN");
  const [demanda, setDemanda] = useState(null);
  const [categorias, setCategorias] = useState(null);
  const [menos, setMenos] = useState(null);
  const [auditoria, setAuditoria] = useState([]);
  const [bitacora, setBitacora] = useState([]);
  const [promedio, setPromedio] = useState(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const [tarifa, setTarifa] = useState({ patente: "", valor: "" });
  const [ejecutando, setEjecutando] = useState(false);

  const cargar = () => {
    setError("");
    Promise.all([api.oDemanda(), api.oCategorias(), api.oMenosPromedio(), api.oAuditoria()])
      .then(([d, c, m, a]) => { setDemanda(d); setCategorias(c); setMenos(m); setAuditoria(a); if (!tarifa.patente && d[0]) setTarifa((t) => ({ ...t, patente: d[0].patente })); })
      .catch((e) => setError(e.message));
    // Se cargan aparte: si fallan, el resto de la pantalla sigue funcionando
    api.oLog().then(setBitacora).catch(() => setBitacora([]));
    api.oPromedio().then((p) => setPromedio(p.promedioArriendos)).catch(() => setPromedio(null));
  };
  useEffect(cargar, []);

  const actualizar = async (e) => {
    e.preventDefault();
    setEjecutando(true);
    try {
      const r = await api.oTarifa(tarifa.patente, Number(tarifa.valor));
      setToast({ tipo: "ok", msg: `Tarifa de ${r.patente} actualizada a ${clp(r.valorDia)}. Los triggers de fila y de sentencia registraron el cambio.` });
      cargar();
    } catch (err) {
      setToast({ tipo: "error", msg: `Oracle respondió: ${err.message}` });
    } finally {
      setEjecutando(false);
    }
  };

  return (
    <>
      <PageHeader kicker="Base relacional · Oracle" title="Objetos PL/SQL"
        subtitle="Procedimientos, funciones y triggers del paquete PKG_TRUCK_RENTAL ejecutados en vivo">
        <motion.button whileHover={{ rotate: 0, scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={cargar}
          className="glass flex items-center gap-2 rounded-2xl px-4 py-3 text-sm text-white">
          <RefreshCw size={16} /> Ejecutar de nuevo
        </motion.button>
      </PageHeader>

      {error && (
        <GlassCard className="mb-6 flex items-start gap-3 border-amber-300/30 p-5 text-amber-200">
          <ShieldAlert className="mt-0.5 shrink-0" size={20} />
          <div>
            <p className="font-medium">No se pudo conectar con Oracle: {error}</p>
            <p className="mt-1 text-sm text-amber-200/70">La base Oracle tarda unos minutos en iniciar la primera vez. Revisa <code>docker compose logs oracle-truckrental</code>.</p>
          </div>
        </GlassCard>
      )}

      {/* Demanda de la flota */}
      <GlassCard className="p-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-white">Demanda de la flota</h3>
            <p className="mt-1 flex flex-wrap gap-1.5 text-xs text-mist/50"><Obj>sp_reporte_demanda</Obj> RECORD + cursor · <Obj>fn_clasificar_demanda</Obj> VARRAY</p>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px]">
            {Object.keys(CLASE).map((c) => <span key={c} className={`rounded-full bg-gradient-to-r px-2.5 py-0.5 font-semibold ${CLASE[c]}`}>{c}</span>)}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {!demanda && !error && Array.from({ length: 10 }).map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
          {demanda?.map((c, i) => (
            <motion.div key={c.patente} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.04 }}
              className="rounded-2xl border border-white/5 bg-white/[0.03] p-4 transition hover:border-leaf/30">
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-xs font-bold text-navy">{c.patente}</span>
                <span className={`rounded-full bg-gradient-to-r px-2 py-0.5 text-[10px] font-semibold ${CLASE[c.clasificacion] || CLASE["Sin Demanda"]}`}>{c.clasificacion}</span>
              </div>
              <p className="mt-3 text-2xl font-semibold text-white">{c.totalArriendos}<span className="ml-1 text-xs font-normal text-mist/45">arriendos</span></p>
              <p className="truncate text-xs text-mist/55">{c.marca} · {c.tipo}</p>
            </motion.div>
          ))}
        </div>
      </GlassCard>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        {/* Resumen por categoría */}
        <GlassCard delay={0.1} className="p-6">
          <h3 className="text-lg font-semibold text-white">Clientes por categoría</h3>
          <p className="mb-5 mt-1 text-xs text-mist/50"><Obj>sp_resumen_categorias</Obj> cursores con parámetro y loops anidados</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {categorias?.map((c, i) => (
              <motion.div key={c.categoria} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.06 }}
                className="rounded-2xl bg-white/[0.03] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-widest text-leaf">{c.categoria}</span>
                  <span className="flex items-center gap-1 text-xs text-mist/55"><Users size={13} /> {c.totalClientes}</span>
                </div>
                <p className="mt-2 text-xl font-semibold text-white">{clp(c.rentaPromedio)}</p>
                <p className="text-xs text-mist/45">renta promedio</p>
                {c.clienteMayorRenta && <p className="mt-2 truncate text-xs text-mist/60">Mayor renta: {c.clienteMayorRenta}</p>}
              </motion.div>
            ))}
          </div>
        </GlassCard>

        {/* Clientes bajo el promedio */}
        <GlassCard delay={0.15} className="p-6">
          <h3 className="text-lg font-semibold text-white">Clientes con menos arriendos que el promedio</h3>
          <p className="mb-5 mt-1 text-xs text-mist/50"><Obj>sp_clientes_menos_promedio</Obj> llena CLIENTES_ARRIENDOS_MENOS_PROM</p>
          {(promedio ?? menos?.[0]?.promedio) != null && (
            <p className="mb-3 text-sm text-mist/60">
              Promedio: <b className="text-white">{String(promedio ?? menos[0].promedio).replace(".", ",")}</b> arriendos por cliente
              {promedio != null && <span className="ml-2 text-xs text-mist/45">· función sin parámetros <Obj>fn_promedio_arriendos</Obj></span>}
            </p>
          )}
          <div className="space-y-2">
            {menos?.map((c, i) => (
              <motion.div key={c.numrunCli} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.05 }}
                className="flex items-center justify-between rounded-2xl bg-white/[0.03] px-4 py-3">
                <span className="text-sm text-white">{c.nombre}</span>
                <span className="rounded-full bg-cyan-400/10 px-2.5 py-0.5 text-xs text-cyan-200">{c.totalArriendos}</span>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-5">
        {/* Actualizar tarifa */}
        <GlassCard delay={0.2} className="p-6 xl:col-span-2">
          <div className="mb-1 flex items-center gap-2">
            <Database size={18} className="text-leaf" />
            <h3 className="text-lg font-semibold text-white">Actualizar tarifa</h3>
          </div>
          <p className="mb-5 text-xs leading-6 text-mist/50"><Obj>sp_actualizar_tarifa</Obj> excepción <Obj>ex_tarifa_invalida</Obj> · dispara <Obj>trg_valida_tarifa</Obj>, <Obj>trg_auditoria_tarifa</Obj> (fila) y <Obj>trg_control_camion</Obj> (sentencia)</p>
          {esAdmin ? (
            <form onSubmit={actualizar} className="space-y-3">
              <select value={tarifa.patente} onChange={(e) => setTarifa({ ...tarifa, patente: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-white focus:outline-none">
                {demanda?.map((c) => <option key={c.patente} value={c.patente}>{c.patente} · {c.marca} · {clp(c.valorDia)}/día</option>)}
              </select>
              <input type="number" value={tarifa.valor} onChange={(e) => setTarifa({ ...tarifa, valor: e.target.value })} placeholder="Nuevo valor diario (prueba con -5000)"
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-white placeholder:text-mist/35 focus:border-leaf/60 focus:outline-none" required />
              <motion.button whileTap={{ scale: 0.97 }} disabled={ejecutando}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-leaf to-mint py-3 text-sm font-semibold text-navy glow-leaf disabled:opacity-60">
                <Play size={16} /> {ejecutando ? "Ejecutando en Oracle…" : "Ejecutar procedimiento"}
              </motion.button>
              <p className="text-xs text-mist/45">Si ingresas un valor ≤ 0, el paquete lanza la excepción propia y Oracle responde con ORA-20002. Con 60000000 la garantía no cabe en la columna: excepción no predefinida ORA-01438 → ORA-20004.</p>
            </form>
          ) : (
            <p className="flex items-center gap-2 rounded-xl bg-white/[0.03] px-4 py-3 text-sm text-mist/60"><Lock size={16} /> Solo un administrador puede cambiar tarifas.</p>
          )}
        </GlassCard>

        {/* Auditoría */}
        <GlassCard delay={0.25} className="p-6 xl:col-span-3">
          <div className="mb-1 flex items-center gap-2">
            <History size={18} className="text-cyan-300" />
            <h3 className="text-lg font-semibold text-white">Auditoría de tarifas</h3>
          </div>
          <p className="mb-5 text-xs text-mist/50">Filas insertadas automáticamente por <Obj>trg_auditoria_tarifa</Obj></p>
          {auditoria.length === 0 ? (
            <p className="rounded-xl bg-white/[0.03] px-4 py-6 text-center text-sm text-mist/50">Aún no hay cambios de tarifa registrados.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-xs uppercase tracking-wider text-mist/45">
                  <th className="pb-3">Patente</th><th className="pb-3">Anterior</th><th className="pb-3">Nuevo</th><th className="pb-3">Usuario BD</th><th className="pb-3">Fecha</th>
                </tr></thead>
                <tbody>
                  {auditoria.map((a, i) => (
                    <motion.tr key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border-t border-white/5">
                      <td className="py-2.5 font-mono text-white">{a.patente}</td>
                      <td className="py-2.5 text-mist/60 line-through">{clp(a.valorAnterior)}</td>
                      <td className="py-2.5 font-semibold text-leaf">{clp(a.valorNuevo)}</td>
                      <td className="py-2.5 font-mono text-xs text-mist/60">{a.usuario}</td>
                      <td className="py-2.5 text-mist/60">{new Date(a.fecha).toLocaleString("es-CL")}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GlassCard>
      </div>

      {/* Bitácora LOG_PROCESO */}
      <GlassCard delay={0.3} className="mt-4 p-6">
        <div className="mb-1 flex items-center gap-2">
          <ScrollText size={18} className="text-violet-300" />
          <h3 className="text-lg font-semibold text-white">Bitácora de procesos</h3>
        </div>
        <p className="mb-3 text-xs leading-6 text-mist/50">
          Tabla LOG_PROCESO · filas <span className={`rounded-full px-2 py-0.5 ${TIPO.PROCEDIMIENTO}`}>PROCEDIMIENTO</span> escritas por el procedimiento privado <Obj>pr_registrar_log</Obj> ·
          filas <span className={`rounded-full px-2 py-0.5 ${TIPO.SENTENCIA}`}>SENTENCIA</span> escritas por el trigger de sentencia <Obj>trg_control_camion</Obj>
        </p>
        <p className="mb-5 text-xs text-mist/45">Un cambio de tarifa deja una fila por camión en la auditoría (trigger de fila) y una sola fila aquí por la sentencia completa.</p>
        {bitacora.length === 0 ? (
          <p className="rounded-xl bg-white/[0.03] px-4 py-6 text-center text-sm text-mist/50">Aún no hay registros en la bitácora.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-xs uppercase tracking-wider text-mist/45">
                <th className="pb-3">Proceso</th><th className="pb-3">Tipo</th><th className="pb-3">Estado</th><th className="pb-3">Filas</th><th className="pb-3">Mensaje</th><th className="pb-3">Fecha</th>
              </tr></thead>
              <tbody>
                {bitacora.map((l, i) => (
                  <motion.tr key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border-t border-white/5">
                    <td className="py-2.5 font-mono text-xs text-white">{l.proceso}</td>
                    <td className="py-2.5"><span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${TIPO[l.tipo] || TIPO.PROCEDIMIENTO}`}>{l.tipo}</span></td>
                    <td className={`py-2.5 text-xs font-semibold ${l.estado === "OK" ? "text-leaf" : "text-rose-300"}`}>{l.estado}</td>
                    <td className="py-2.5 text-mist/60">{l.filas ?? "—"}</td>
                    <td className="max-w-xs truncate py-2.5 text-xs text-mist/60" title={l.mensaje || ""}>{l.mensaje || "—"}</td>
                    <td className="py-2.5 text-mist/60">{new Date(l.fecha).toLocaleString("es-CL")}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
