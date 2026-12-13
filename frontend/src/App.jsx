import { useEffect, useState } from "react";
import { useAuth } from "./auth/AuthContext.jsx";
import LiquidBackground from "./components/LiquidBackground.jsx";
import Layout, { NAV } from "./components/Layout.jsx";
import Login from "./pages/Login.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import EmpleadoDashboard from "./pages/EmpleadoDashboard.jsx";
import Camiones from "./pages/Camiones.jsx";
import Clientes from "./pages/Clientes.jsx";
import Oracle from "./pages/Oracle.jsx";

const PAGINAS = { admin: AdminDashboard, empleado: EmpleadoDashboard, camiones: Camiones, clientes: Clientes, oracle: Oracle };
const INICIO = { ADMIN: "admin", EMPLEADO: "empleado", CLIENTE: "camiones" };

export default function App() {
  const { user, rol, hasRole } = useAuth();
  const [vista, setVista] = useState(null);

  // Al iniciar sesión, cada rol entra a su propia pantalla
  useEffect(() => { setVista(user ? INICIO[rol] || "camiones" : null); }, [user]);

  if (!user) return (<><LiquidBackground /><Login /></>);

  // Protección en la interfaz: si el rol no tiene acceso a la vista, vuelve a su inicio
  const permitida = NAV.find((n) => n.id === vista && hasRole(...n.roles));
  const Pagina = PAGINAS[permitida ? vista : INICIO[rol]] || Camiones;

  return (
    <>
      <LiquidBackground />
      <Layout vista={vista} setVista={setVista}>
        <Pagina irA={setVista} />
      </Layout>
    </>
  );
}
