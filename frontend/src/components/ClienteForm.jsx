import { useState } from "react";

const CATEGORIAS = ["BRONCE", "PLATA", "GOLD", "PLATINUM"];
const ESTADOS = ["SOLTERO", "CASADO", "DIVORCIADO", "VIUDO", "SEPARADO"];

const vacio = {
  id: "", dv: "", primer: "", segundo: "", apPaterno: "", apMaterno: "",
  direccion: "", comuna: "", celular: "", renta: "", fechaNacimiento: "",
  categoria: "BRONCE", estadoCivil: "SOLTERO",
};

const aForm = (c) => ({
  ...vacio,
  id: c.id, dv: c.dv || "",
  primer: c.nombre?.primer || "", segundo: c.nombre?.segundo || "",
  apPaterno: c.nombre?.apPaterno || "", apMaterno: c.nombre?.apMaterno || "",
  direccion: c.direccion || "", comuna: c.comuna || "",
  celular: c.telefonos?.celular || "", renta: c.renta || "",
  fechaNacimiento: c.fechaNacimiento || "",
  categoria: c.categoria || "BRONCE", estadoCivil: c.estadoCivil || "SOLTERO",
});

const num = (v) => (v === "" || v == null ? undefined : Number(v));
const up = (v) => (v ? v.toUpperCase() : undefined);

const aDocumento = (f) => ({
  id: num(f.id),
  dv: f.dv ? f.dv.toUpperCase() : undefined,
  nombre: { primer: up(f.primer), segundo: up(f.segundo), apPaterno: up(f.apPaterno), apMaterno: up(f.apMaterno) },
  direccion: f.direccion || undefined,
  comuna: f.comuna,
  telefonos: f.celular ? { celular: num(f.celular) } : undefined,
  renta: num(f.renta),
  fechaNacimiento: f.fechaNacimiento || undefined,
  categoria: f.categoria,
  estadoCivil: f.estadoCivil,
});

export default function ClienteForm({ cliente, onGuardar, onCancelar }) {
  const editando = Boolean(cliente);
  const [f, setF] = useState(editando ? aForm(cliente) : vacio);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    setGuardando(true); setError("");
    try { await onGuardar(aDocumento(f)); }
    catch (err) { setError(err.message); }
    finally { setGuardando(false); }
  };

  return (
    <form onSubmit={enviar}>
      {error && <p className="mb-4 rounded-xl bg-red-500/10 px-4 py-2.5 text-sm text-red-300">{error}</p>}
      <div className="grid grid-cols-4 gap-3">
        <Campo label="RUN (sin DV)" span={2}><input type="number" value={f.id} onChange={set("id")} required disabled={editando} className={INPUT} /></Campo>
        <Campo label="DV"><input value={f.dv} onChange={set("dv")} maxLength={1} className={INPUT} /></Campo>
        <Campo label="Categoría">
          <select value={f.categoria} onChange={set("categoria")} className={INPUT}>{CATEGORIAS.map((c) => <option key={c}>{c}</option>)}</select>
        </Campo>
        <Campo label="Primer nombre" span={2}><input value={f.primer} onChange={set("primer")} required className={INPUT} /></Campo>
        <Campo label="Segundo nombre" span={2}><input value={f.segundo} onChange={set("segundo")} className={INPUT} /></Campo>
        <Campo label="Apellido paterno" span={2}><input value={f.apPaterno} onChange={set("apPaterno")} required className={INPUT} /></Campo>
        <Campo label="Apellido materno" span={2}><input value={f.apMaterno} onChange={set("apMaterno")} className={INPUT} /></Campo>
        <Campo label="Dirección" span={2}><input value={f.direccion} onChange={set("direccion")} className={INPUT} /></Campo>
        <Campo label="Comuna" span={2}><input value={f.comuna} onChange={set("comuna")} required className={INPUT} /></Campo>
        <Campo label="Celular" span={2}><input type="number" value={f.celular} onChange={set("celular")} className={INPUT} /></Campo>
        <Campo label="Renta" span={2}><input type="number" value={f.renta} onChange={set("renta")} className={INPUT} /></Campo>
        <Campo label="Fecha de nacimiento" span={2}><input type="date" value={f.fechaNacimiento} onChange={set("fechaNacimiento")} className={`${INPUT} [color-scheme:dark]`} /></Campo>
        <Campo label="Estado civil" span={2}>
          <select value={f.estadoCivil} onChange={set("estadoCivil")} className={INPUT}>{ESTADOS.map((s) => <option key={s}>{s}</option>)}</select>
        </Campo>
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={onCancelar} className="rounded-xl border border-white/10 px-5 py-2.5 text-sm text-mist/75 transition hover:text-white">Cancelar</button>
        <button disabled={guardando} className="rounded-xl bg-gradient-to-r from-leaf to-mint px-6 py-2.5 text-sm font-semibold text-navy glow-leaf disabled:opacity-60">
          {guardando ? "Guardando…" : editando ? "Guardar cambios" : "Registrar cliente"}
        </button>
      </div>
    </form>
  );
}

const INPUT = "w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-white transition focus:border-leaf/60 focus:bg-leaf/5 focus:outline-none disabled:opacity-50";

function Campo({ label, span = 1, children }) {
  return (
    <label className={`flex flex-col gap-1.5 text-xs text-mist/55 ${span === 2 ? "col-span-4 sm:col-span-2" : "col-span-2 sm:col-span-1"}`}>
      {label}{children}
    </label>
  );
}
