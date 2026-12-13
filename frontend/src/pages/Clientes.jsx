import { useEffect, useState } from "react";
import { api, clp } from "../api.js";
import ClienteForm from "../components/ClienteForm.jsx";

const nombreCompleto = (n) =>
  [n?.primer, n?.segundo, n?.apPaterno, n?.apMaterno].filter(Boolean).join(" ");

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [filtros, setFiltros] = useState({ buscar: "", categoria: "", comuna: "" });
  const [form, setForm] = useState(null); // null | "nuevo" | cliente
  const [aviso, setAviso] = useState(null);

  const cargar = () =>
    api.clientes(filtros)
      .then(setClientes)
      .catch((e) => setAviso({ tipo: "error", msg: e.message }));

  useEffect(() => {
    const t = setTimeout(cargar, 250); // espera a que termine de escribir
    return () => clearTimeout(t);
  }, [filtros]);

  const guardar = async (doc) => {
    if (form === "nuevo") {
      await api.crearCliente(doc);
      setAviso({ tipo: "ok", msg: `Cliente ${doc.id} creado` });
    } else {
      await api.actualizarCliente(form.id, doc);
      setAviso({ tipo: "ok", msg: `Cliente ${form.id} actualizado` });
    }
    setForm(null);
    cargar();
  };

  const eliminar = async (c) => {
    if (!window.confirm(`¿Eliminar a ${nombreCompleto(c.nombre)}?`)) return;
    try {
      await api.eliminarCliente(c.id);
      setAviso({ tipo: "ok", msg: `Cliente ${c.id} eliminado` });
      cargar();
    } catch (e) {
      setAviso({ tipo: "error", msg: e.message });
    }
  };

  const set = (k) => (e) => setFiltros({ ...filtros, [k]: e.target.value });

  return (
    <section>
      <div className="page-head">
        <div>
          <h1>Clientes</h1>
          <p className="muted">{clientes.length} clientes · CRUD sobre la colección <code>clientes</code></p>
        </div>
        <button className="btn" onClick={() => setForm("nuevo")}>+ Nuevo cliente</button>
      </div>

      <div className="filters wide">
        <input placeholder="Buscar por nombre o apellido" value={filtros.buscar} onChange={set("buscar")} />
        <select value={filtros.categoria} onChange={set("categoria")}>
          <option value="">Todas las categorías</option>
          {["BRONCE", "PLATA", "GOLD", "PLATINUM"].map((c) => <option key={c}>{c}</option>)}
        </select>
        <input placeholder="Comuna" value={filtros.comuna} onChange={set("comuna")} />
      </div>

      {aviso && (
        <div className={`alert ${aviso.tipo}`} onClick={() => setAviso(null)}>
          {aviso.msg}
        </div>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>RUN</th><th>Nombre</th><th>Comuna</th><th>Categoría</th><th>Renta</th><th></th>
            </tr>
          </thead>
          <tbody>
            {clientes.map((c) => (
              <tr key={c.id}>
                <td className="mono">{c.id}{c.dv ? `-${c.dv}` : ""}</td>
                <td>{nombreCompleto(c.nombre)}</td>
                <td>{c.comuna}</td>
                <td><span className="chip">{c.categoria}</span></td>
                <td>{clp(c.renta)}</td>
                <td className="row-actions">
                  <div>
                    <button className="btn small ghost" onClick={() => setForm(c)}>Editar</button>
                    <button className="btn small danger" onClick={() => eliminar(c)}>Eliminar</button>
                  </div>
                </td>
              </tr>
            ))}
            {clientes.length === 0 && (
              <tr><td colSpan={6} className="muted center">Sin resultados</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {form && (
        <ClienteForm
          cliente={form === "nuevo" ? null : form}
          onGuardar={guardar}
          onCancelar={() => setForm(null)}
        />
      )}
    </section>
  );
}
