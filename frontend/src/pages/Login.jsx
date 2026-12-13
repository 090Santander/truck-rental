import { motion } from "framer-motion";
import { ArrowRight, Lock, ShieldCheck, User } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../auth/AuthContext.jsx";

const DEMO = [
  { user: "admin", pass: "admin123", rol: "Administrador", desc: "Dashboard general y CRUD completo" },
  { user: "empleado", pass: "empleado123", rol: "Empleado", desc: "Operación diaria y gestión de clientes" },
  { user: "cliente", pass: "cliente123", rol: "Cliente", desc: "Consulta del catálogo de la flota" },
];

export default function Login() {
  const { login } = useAuth();
  const [form, setForm] = useState({ user: "", pass: "" });
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const entrar = async (e) => {
    e?.preventDefault();
    setCargando(true); setError("");
    try {
      await login(form.user, form.pass);
    } catch (err) {
      setError(err.status === 401 ? "Usuario o contraseña incorrectos" : "No se pudo conectar con el servidor");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="grid min-h-full lg:grid-cols-2">
      {/* Lado visual */}
      <div className="relative hidden items-center justify-center overflow-hidden p-12 lg:flex">
        <motion.img src="/img/il_flota.png" alt="Flota de Truck Rental"
          className="absolute inset-0 h-full w-full object-cover opacity-90 [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_78%)]"
          initial={{ scale: 1.08, opacity: 0 }} animate={{ scale: 1, opacity: 0.9 }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} />
        <motion.div className="relative mt-auto w-full max-w-lg" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.7 }}>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-leaf">BDY1103 · Taller de Base de Datos</p>
          <h2 className="text-4xl font-semibold leading-tight text-white">
            De Oracle a <span className="text-gradient">MongoDB</span>, en una sola plataforma.
          </h2>
        </motion.div>
      </div>

      {/* Formulario */}
      <div className="flex items-center justify-center p-6">
        <motion.div className="glass w-full max-w-md rounded-[2rem] p-8 md:p-10"
          initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 160, damping: 20 }}>
          <div className="mb-8 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-leaf to-forest font-bold text-navy glow-leaf">TR</div>
            <div>
              <h1 className="text-2xl font-semibold text-white">Truck Rental</h1>
              <p className="text-sm text-mist/55">Inicia sesión para continuar</p>
            </div>
          </div>

          <form onSubmit={entrar} className="space-y-4">
            <Campo icon={User} placeholder="Usuario" value={form.user} onChange={(v) => setForm({ ...form, user: v })} autoFocus />
            <Campo icon={Lock} placeholder="Contraseña" type="password" value={form.pass} onChange={(v) => setForm({ ...form, pass: v })} />
            {error && (
              <motion.p initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: [0, -6, 6, -3, 0] }} className="rounded-xl bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
                {error}
              </motion.p>
            )}
            <motion.button whileHover={{ scale: 1.015 }} whileTap={{ scale: 0.98 }} disabled={cargando || !form.user || !form.pass}
              className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-leaf to-mint py-3.5 font-semibold text-navy glow-leaf transition disabled:opacity-50">
              {cargando ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-navy/30 border-t-navy" /> : <>Entrar <ArrowRight size={18} className="transition group-hover:translate-x-1" /></>}
            </motion.button>
          </form>

          <div className="mt-8">
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-mist/45">
              <ShieldCheck size={14} /> Usuarios de demostración
            </p>
            <div className="space-y-2">
              {DEMO.map((d, i) => (
                <motion.button key={d.user} type="button" onClick={() => setForm({ user: d.user, pass: d.pass })}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.08 }}
                  className="flex w-full items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] px-4 py-2.5 text-left transition hover:border-leaf/40 hover:bg-leaf/5">
                  <span>
                    <span className="block text-sm font-medium text-white">{d.rol}</span>
                    <span className="block text-xs text-mist/45">{d.desc}</span>
                  </span>
                  <code className="font-mono text-xs text-leaf/80">{d.user}</code>
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function Campo({ icon: Icon, onChange, ...rest }) {
  return (
    <label className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 transition focus-within:border-leaf/60 focus-within:bg-leaf/5">
      <Icon size={18} className="text-mist/40 transition group-focus-within:text-leaf" />
      <input {...rest} onChange={(e) => onChange(e.target.value)} className="w-full bg-transparent text-white placeholder:text-mist/35 focus:outline-none" />
    </label>
  );
}
