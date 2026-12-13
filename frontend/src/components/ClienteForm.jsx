import { useState } from "react";

const CATEGORIAS = ["BRONCE", "PLATA", "GOLD", "PLATINUM"];
const ESTADOS = ["SOLTERO", "CASADO", "DIVORCIADO", "VIUDO", "SEPARADO"];

const vacio = {
  id: "", dv: "", primer: "", segundo: "", apPaterno: "", apMaterno: "",
  direccion: "", comuna: "", celular: "", renta: "", fechaNacimiento: "",
  categoria: "BRONCE", estadoCivil: "SOLTERO",
};

// Convierte el documento de la API a campos planos del formulario y viceversa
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

const aDocumento = (f) => ({
  id: num(f.id),
  dv: f.dv || undefined,
  nombre: {
    primer: f.primer.toUpperCase(), segundo: f.segundo ? f.segundo.toUpperCase() : undefined,
    apPaterno: f.apPaterno.toUpperCase(), apMaterno: f.apMaterno ? f.apMaterno.toUpperCase() : undefined,
  },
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
    setGuardando(true);
    setError("");
    try {
      await onGuardar(aDocumento(f));
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="modal-bg" onClick={onCancelar}>
      <form className="modal" onSubmit={enviar} onClick={(e) => e.stopPropagation()}>
        <h2>{editando ? "Editar cliente" : "Nuevo cliente"}</h2>
        {error && <div className="alert error">{error}</div>}

        <div className="form-grid">
          <label className="span2">RUN (sin DV)
            <input type="number" value={f.id} onChange={set("id")} required disabled={editando} />
          </label>
          <label className="span1">DV<input value={f.dv} onChange={set("dv")} maxLength={1} /></label>
          <label className="span1">Categoría
            <select value={f.categoria} onChange={set("categoria")}>
              {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>

          <label>Primer nombre<input value={f.primer} onChange={set("primer")} required /></label>
          <label>Segundo nombre<input value={f.segundo} onChange={set("segundo")} /></label>
          <label>Apellido paterno<input value={f.apPaterno} onChange={set("apPaterno")} required /></label>
          <label>Apellido materno<input value={f.apMaterno} onChange={set("apMaterno")} /></label>

          <label className="span2">Dirección<input value={f.direccion} onChange={set("direccion")} /></label>
          <label className="span2">Comuna<input value={f.comuna} onChange={set("comuna")} required /></label>

          <label>Celular<input type="number" value={f.celular} onChange={set("celular")} /></label>
          <label>Renta<input type="number" value={f.renta} onChange={set("renta")} /></label>
          <label>Nacimiento<input type="date" value={f.fechaNacimiento} onChange={set("fechaNacimiento")} /></label>
          <label>Estado civil
            <select value={f.estadoCivil} onChange={set("estadoCivil")}>
              {ESTADOS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
        </div>

        <div className="actions">
          <button type="button" className="btn ghost" onClick={onCancelar}>Cancelar</button>
          <button className="btn" disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</button>
        </div>
      </form>
    </div>
  );
}
