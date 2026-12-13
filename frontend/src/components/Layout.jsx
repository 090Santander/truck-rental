import { AnimatePresence, motion } from "framer-motion";
import { Database, LayoutDashboard, LogOut, Truck, Users, Gauge } from "lucide-react";
import { useAuth } from "../auth/AuthContext.jsx";
import RoleBadge from "./RoleBadge.jsx";

export const NAV = [
  { id: "admin", label: "Dashboard", icon: LayoutDashboard, roles: ["ADMIN"] },
  { id: "empleado", label: "Operación", icon: Gauge, roles: ["ADMIN", "EMPLEADO"] },
  { id: "camiones", label: "Flota", icon: Truck, roles: ["ADMIN", "EMPLEADO", "CLIENTE"] },
  { id: "clientes", label: "Clientes", icon: Users, roles: ["ADMIN", "EMPLEADO"] },
  { id: "oracle", label: "Oracle PL/SQL", icon: Database, roles: ["ADMIN", "EMPLEADO"] },
];

export default function Layout({ vista, setVista, children }) {
  const { user, rol, logout, hasRole } = useAuth();
  const items = NAV.filter((n) => hasRole(...n.roles));

  return (
    <div className="flex min-h-full">
      {/* Barra lateral de vidrio */}
      <aside className="glass sticky top-4 m-4 hidden h-[calc(100vh-2rem)] w-64 shrink-0 flex-col rounded-3xl p-5 lg:flex">
        <div className="mb-10 flex items-center gap-3 px-2">
          <div className="relative grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-leaf to-forest font-bold text-navy glow-leaf">
            TR
          </div>
          <div>
            <p className="font-semibold text-white">Truck Rental</p>
            <p className="text-xs text-mist/50">Oracle · MongoDB</p>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5">
          {items.map(({ id, label, icon: Icon }) => {
            const active = vista === id;
            return (
              <button key={id} onClick={() => setVista(id)}
                className={`relative flex items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium transition-colors ${active ? "text-navy" : "text-mist/70 hover:bg-white/5 hover:text-white"}`}>
                {active && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-2xl bg-gradient-to-r from-leaf to-mint glow-leaf"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                )}
                <Icon size={18} className="relative" />
                <span className="relative">{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="rounded-2xl bg-white/5 p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-forest to-deep text-sm font-semibold uppercase text-leaf">
              {user.username.slice(0, 2)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">{user.username}</p>
              <RoleBadge rol={rol} />
            </div>
          </div>
          <button onClick={logout} className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-2 text-sm text-mist/70 transition hover:border-red-400/40 hover:text-red-300">
            <LogOut size={15} /> Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barra superior en pantallas chicas */}
        <header className="glass sticky top-0 z-30 m-3 flex items-center justify-between rounded-2xl px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-leaf to-forest text-sm font-bold text-navy">TR</div>
            <RoleBadge rol={rol} />
          </div>
          <div className="flex gap-1">
            {items.map(({ id, icon: Icon }) => (
              <button key={id} onClick={() => setVista(id)} className={`rounded-xl p-2.5 ${vista === id ? "bg-leaf text-navy" : "text-mist/70"}`}>
                <Icon size={18} />
              </button>
            ))}
            <button onClick={logout} className="rounded-xl p-2.5 text-mist/70"><LogOut size={18} /></button>
          </div>
        </header>

        <main className="flex-1 px-4 pb-12 pt-4 md:px-8 lg:pt-10">
          <AnimatePresence mode="wait">
            <motion.div key={vista}
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
