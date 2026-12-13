import { AnimatePresence, motion } from "framer-motion";
import { Search, SlidersHorizontal, UserRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import GlassCard from "../components/GlassCard.jsx";
import Modal from "../components/Modal.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { clp, imagenCamion } from "../utils.js";

export default function Camiones() {
  const [camiones, setCamiones] = useState(null);
  const [tipos, setTipos] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [filtros, setFiltros] = useState({ tipo: "", marca: "", orden: "precio_asc" });
  const [buscar, setBuscar] = useState("");
  const [detalle, setDetalle] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.tipos().then(setTipos).catch(() => {});
    api.marcas().then(setMarcas).catch(() => {});
  }, []);

  useEffect(() => {
    setCamiones(null);
    api.camiones(filtros).then((d) => { setCamiones(d); setError(""); }).catch((e) => setError(e.message));
  }, [filtros]);

  const visibles = useMemo(() => {
    const q = buscar.trim().toLowerCase();
    return (camiones || []).filter((c) => !q || `${c.id} ${c.marca} ${c.color}`.toLowerCase().includes(q));
  }, [camiones, buscar]);

  return (
    <>
      <PageHeader kicker="Colección camiones" title="Flota disponible"
        subtitle="Filtros sobre campos embebidos (tipo.nombre, marca) sin ningún JOIN" />

      {/* Filtros: tipo como "píldoras" animadas */}
      <GlassCard className="mb-6 flex flex-wrap items-center gap-3 p-3">
        <div className="flex flex-wrap gap-1.5">
          {["", ...tipos].map((t) => {
            const active = filtros.tipo === t;
            return (
              <button key={t || "todos"} onClick={() => setFiltros({ ...filtros, tipo: t })}
                className={`relative rounded-xl px-4 py-2 text-sm transition ${active ? "text-navy" : "text-mist/65 hover:text-white"}`}>
                {active && <motion.span layoutId="tipo-pill" className="absolute inset-0 rounded-xl bg-gradient-to-r from-leaf to-mint" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
                <span className="relative">{t || "Todos"}</span>
              </button>
            );
          })}
        </div>
        <div className="ml-auto flex flex-wrap gap-2">
          <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
            <Search size={15} className="text-mist/40" />
            <input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Patente o marca" className="w-36 bg-transparent text-sm text-white placeholder:text-mist/35 focus:outline-none" />
          </label>
          <select value={filtros.marca} onChange={(e) => setFiltros({ ...filtros, marca: e.target.value })} className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white focus:outline-none">
            <option value="">Todas las marcas</option>
            {marcas.map((m) => <option key={m}>{m}</option>)}
          </select>
          <button onClick={() => setFiltros({ ...filtros, orden: filtros.orden === "precio_asc" ? "precio_desc" : "precio_asc" })}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white transition hover:border-leaf/40">
            <SlidersHorizontal size={15} /> {filtros.orden === "precio_asc" ? "Menor precio" : "Mayor precio"}
          </button>
        </div>
      </GlassCard>

      {error && <GlassCard className="mb-4 p-5 text-red-300">No se pudo cargar el catálogo: {error}</GlassCard>}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {!camiones && !error && Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-80 rounded-3xl" />)}
        <AnimatePresence mode="popLayout">
          {visibles.map((c, i) => (
            <motion.button key={c.id} layout
              initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.45, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -6 }} onClick={() => setDetalle(c)}
              className="glass group relative overflow-hidden rounded-3xl p-5 text-left">
              <div className="absolute inset-x-6 top-10 h-32 rounded-full bg-leaf/0 blur-3xl transition-all duration-500 group-hover:bg-leaf/20" />
              <div className="relative flex items-center justify-between">
                <span className="rounded-lg border-2 border-white/80 bg-white px-2 py-0.5 font-mono text-sm font-bold text-navy shadow">{c.id}</span>
                {c.tipo && <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-mint">{c.tipo.nombre}</span>}
              </div>
              <img src={imagenCamion(c)} alt={`${c.marca} ${c.tipo?.nombre || ""}`} loading="lazy"
                className="relative mx-auto my-2 h-40 w-full object-contain transition duration-500 group-hover:scale-105 group-hover:animate-float" />
              <div className="relative flex items-end justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-white">{c.marca}</h3>
                  <p className="text-sm text-mist/50">{[c.color, c.anio, c.motor && `motor ${c.motor}`].filter(Boolean).join(" · ")}</p>
                </div>
                <p className="text-right">
                  <span className="block text-2xl font-semibold text-leaf">{clp(c.valorArriendoDia)}</span>
                  <span className="text-xs text-mist/45">por día</span>
                </p>
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
      {camiones && visibles.length === 0 && <p className="mt-10 text-center text-mist/50">No hay camiones con esos filtros.</p>}

      <Modal open={!!detalle} onClose={() => setDetalle(null)}>
        {detalle && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="relative grid place-items-center rounded-2xl bg-gradient-to-br from-forest/30 to-transparent p-4">
              <img src={imagenCamion(detalle)} alt={detalle.marca} className="w-full animate-float object-contain" />
            </div>
            <div>
              <span className="rounded-lg bg-white px-2 py-0.5 font-mono text-sm font-bold text-navy">{detalle.id}</span>
              <h2 className="mt-3 text-3xl font-semibold text-white">{detalle.marca}</h2>
              <p className="text-mint">{detalle.tipo?.nombre}</p>
              <dl className="mt-5 space-y-2 text-sm">
                {[["Valor diario", clp(detalle.valorArriendoDia)], ["Garantía diaria", clp(detalle.valorGarantiaDia)], ["Año", detalle.anio], ["Color", detalle.color], ["Motor", detalle.motor]]
                  .filter(([, v]) => v != null && v !== "—").map(([k, v]) => (
                    <div key={k} className="flex justify-between border-b border-white/5 pb-2"><dt className="text-mist/55">{k}</dt><dd className="text-white">{v}</dd></div>
                  ))}
              </dl>
              {detalle.empleadoResponsable && (
                <p className="mt-5 flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm text-mist/75">
                  <UserRound size={15} className="text-leaf" /> Responsable: {detalle.empleadoResponsable.nombre}
                </p>
              )}
              <p className="mt-4 font-mono text-[11px] text-mist/35">Documento embebido: tipo y responsable viven dentro del camión</p>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
