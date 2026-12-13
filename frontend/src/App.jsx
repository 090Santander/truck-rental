import { useState } from "react";
import Camiones from "./pages/Camiones.jsx";
import Clientes from "./pages/Clientes.jsx";

export default function App() {
  const [vista, setVista] = useState("camiones");
  return (
    <>
      <header className="topbar">
        <div className="brand">
          <span className="logo">TR</span>
          <div>
            <strong>Truck Rental</strong>
            <small>Microservicios · MongoDB · React</small>
          </div>
        </div>
        <nav>
          <button className={vista === "camiones" ? "tab active" : "tab"} onClick={() => setVista("camiones")}>
            Catálogo de camiones
          </button>
          <button className={vista === "clientes" ? "tab active" : "tab"} onClick={() => setVista("clientes")}>
            Clientes
          </button>
        </nav>
      </header>
      <main className="container">{vista === "camiones" ? <Camiones /> : <Clientes />}</main>
    </>
  );
}
