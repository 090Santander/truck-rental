import { useEffect, useState } from "react";
import { api, clp } from "../api.js";

export default function Camiones() {
  const [camiones, setCamiones] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [filtros, setFiltros] = useState({ tipo: "", marca: "", orden: "precio_asc" });
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    api.tipos().then(setTipos).catch(() => {});
    api.marcas().then(setMarcas).catch(() => {});
  }, []);

  useEffect(() => {
    setCargando(true);
    api.camiones(filtros)
      .then((d) => { setCamiones(d); setError(""); })
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, [filtros]);

  const set = (k) => (e) => setFiltros({ ...filtros, [k]: e.target.value });

  return (
    <section>
      <div className="page-head">
        <div>
          <h1>Catálogo de camiones</h1>
          <p className="muted">{camiones.length} camiones · consulta directa a la colección <code>camiones</code></p>
        </div>
        <div className="filters">
          <select value={filtros.tipo} onChange={set("tipo")}>
            <option value="">Todos los tipos</option>
            {tipos.map((t) => <option key={t}>{t}</option>)}
          </select>
          <select value={filtros.marca} onChange={set("marca")}>
            <option value="">Todas las marcas</option>
            {marcas.map((m) => <option key={m}>{m}</option>)}
          </select>
          <select value={filtros.orden} onChange={set("orden")}>
            <option value="precio_asc">Precio: menor a mayor</option>
            <option value="precio_desc">Precio: mayor a menor</option>
          </select>
        </div>
      </div>

      {error && <div className="alert error">No se pudo cargar el catálogo: {error}</div>}
      {cargando && !error && <p className="muted">Cargando…</p>}

      <div className="grid">
        {camiones.map((c) => (
          <article key={c.id} className="truck">
            <div className="truck-top">
              <span className="plate">{c.id}</span>
              {c.tipo && <span className="chip">{c.tipo.nombre}</span>}
            </div>
            <h3>{c.marca}</h3>
            <p className="muted">
              {[c.color, c.anio, c.motor && `motor ${c.motor}`].filter(Boolean).join(" · ")}
            </p>
            <div className="price">
              {clp(c.valorArriendoDia)} <span>/ día</span>
            </div>
            {c.empleadoResponsable && (
              <p className="resp">Responsable: {c.empleadoResponsable.nombre}</p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
