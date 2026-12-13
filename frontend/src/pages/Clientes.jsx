import { AnimatePresence, motion } from "framer-motion";
import { Lock, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../auth/AuthContext.jsx";
import ClienteForm from "../components/ClienteForm.jsx";
import GlassCard from "../components/GlassCard.jsx";
import Modal from "../components/Modal.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Toast from "../components/Toast.jsx";
import { clp, nombreCompleto } from "../utils.js";

const CAT = { PLATINUM: "from-leaf to-mint", GOLD: "from-amber-300 to-yellow-100", PLATA: "from-slate-300 to-white", BRONCE: "from-orange-400 to-amber-200" };

export default function Clientes() {
  const { hasRole } = useAuth();
  const puedeEliminar = hasRole("ADMIN");
  const [clientes, setClientes] = useState(null);
  const [filtros, setFiltros] = useState({ buscar: "", categoria: "", comuna: "" });
  const [form, setForm] = useState(null);      // null | "nuevo" | cliente
  const [borrar, setBorrar] = useState(null);
  const [toast, setToast] = useState(null);

  const cargar = () => api.clientes(filtros).then(setClientes).catch((e) => setToast({ tipo: "error", msg: e.message }));
  useEffect(() => { const t = setTimeout(cargar, 250); return () => clearTimeout(t); }, [filtros]);

  const guardar = async (doc) => {
    if (form === "nuevo") { await api.crearCliente(doc); setToast({ tipo: "ok", msg: `Cliente ${doc.id} registrado` }); }
    else { await api.actualizarCliente(form.id, doc); setToast({ tipo: "ok", msg: `Cliente ${form.id} actualizado` }); }
    setForm(null); cargar();
  };

  const confirmarBorrado = async () => {
    const c = borrar; setBorrar(null);
    try { await api.eliminarCliente(c.id); setToast({ tipo: "ok", msg: `${nombreCompleto(c.nombre)} fue eliminado` }); cargar(); }
    catch (e) { setToast({ tipo: "error", msg: e.message }); }
  };

  const set = (k) => (e) => setFiltros({ ...filtros, [k]: e.target.value });

  return (
    <>
      <PageHeader kicker="Colección clientes" title="Clientes" subtitle={clientes ? `${clientes.length} registros · CRUD sobre MongoDB` : "Cargando…"}>
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => setForm("nuevo")}
          className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-leaf to-mint px-5 py-3 text-sm font-semibold text-navy glow-leaf">
          <Plus size={17} /> Nuevo cliente
        </motion.button>
      </PageHeader>

      <GlassCard className="mb-5 flex flex-wrap gap-2 p-3">
        <label className="flex min-w-[16rem] flex-1 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
          <Search size={16} className="text-mist/40" />
          <input value={filtros.buscar} onChange={set("buscar")} placeholder="Buscar por nombre o apellido" className="w-full bg-transparent text-sm text-white placeholder:text-mist/35 focus:outline-none" />
        </label>
        <select value={filtros.categoria} onChange={set("categoria")} className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white focus:outline-none">
          <option value="">Todas las categorías</option>
          {Object.keys(CAT).map((c) => <option key={c}>{c}</option>)}
        </select>
        <input value={filtros.comuna} onChange={set("comuna")} placeholder="Comuna" className="w-40 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white placeholder:text-mist/35 focus:outline-none" />
      </GlassCard>

      <GlassCard delay={0.1} className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-left text-xs uppercase tracking-wider text-mist/45">
                <th className="px-6 py-4 font-medium">Cliente</th>
                <th className="px-4 py-4 font-medium">RUN</th>
                <th className="px-4 py-4 font-medium">Comuna</th>
                <th className="px-4 py-4 font-medium">Categoría</th>
                <th className="px-4 py-4 font-medium">Renta</th>
                <th className="px-6 py-4" />
              </tr>
            </thead>
            <tbody>
              {!clientes && Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}><td colSpan={6} className="px-6 py-3"><div className="skeleton h-9 rounded-xl" /></td></tr>
              ))}
              <AnimatePresence>
                {clientes?.map((c, i) => (
                  <motion.tr key={c.id} layout initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: Math.min(i * 0.025, 0.4) }} className="group border-b border-white/[0.04] transition hover:bg-white/[0.035]">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-forest to-deep text-xs font-semibold text-leaf">
                          {(c.nombre?.primer?.[0] || "") + (c.nombre?.apPaterno?.[0] || "")}
                        </div>
                        <span className="font-medium text-white">{nombreCompleto(c.nombre)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-mist/70">{c.id}{c.dv ? `-${c.dv}` : ""}</td>
                    <td className="px-4 py-3.5 text-mist/75">{c.comuna}</td>
                    <td className="px-4 py-3.5">
                      <span className={`rounded-full bg-gradient-to-r px-2.5 py-0.5 text-[11px] font-semibold text-navy ${CAT[c.categoria] || "from-slate-300 to-white"}`}>{c.categoria}</span>
                    </td>
                    <td className="px-4 py-3.5 text-mist/75">{clp(c.renta)}</td>
                    <td className="px-6 py-3.5">
                      <div className="flex justify-end gap-1.5 opacity-70 transition group-hover:opacity-100">
                        <button onClick={() => setForm(c)} title="Editar" className="rounded-lg p-2 text-mist/70 transition hover:bg-leaf/10 hover:text-leaf"><Pencil size={16} /></button>
                        {puedeEliminar ? (
                          <button onClick={() => setBorrar(c)} title="Eliminar" className="rounded-lg p-2 text-mist/70 transition hover:bg-red-500/10 hover:text-red-300"><Trash2 size={16} /></button>
                        ) : (
                          <span title="Solo un administrador puede eliminar" className="rounded-lg p-2 text-mist/25"><Lock size={16} /></span>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
              {clientes?.length === 0 && <tr><td colSpan={6} className="px-6 py-10 text-center text-mist/50">Sin resultados</td></tr>}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <Modal open={!!form} onClose={() => setForm(null)} title={form === "nuevo" ? "Nuevo cliente" : "Editar cliente"}>
        {form && <ClienteForm cliente={form === "nuevo" ? null : form} onGuardar={guardar} onCancelar={() => setForm(null)} />}
      </Modal>

      <Modal open={!!borrar} onClose={() => setBorrar(null)} title="¿Eliminar cliente?">
        {borrar && (
          <>
            <p className="text-mist/75">Se eliminará a <b className="text-white">{nombreCompleto(borrar.nombre)}</b>. Si tiene arriendos registrados, la API lo rechazará (validación con <code className="text-leaf">countDocuments</code>).</p>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setBorrar(null)} className="rounded-xl border border-white/10 px-5 py-2.5 text-sm text-mist/75">Cancelar</button>
              <button onClick={confirmarBorrado} className="rounded-xl bg-gradient-to-r from-red-500 to-rose-400 px-6 py-2.5 text-sm font-semibold text-white">Eliminar</button>
            </div>
          </>
        )}
      </Modal>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
