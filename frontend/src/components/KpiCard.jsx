import GlassCard from "./GlassCard.jsx";
import CountUp from "./CountUp.jsx";

export default function KpiCard({ icon: Icon, label, value, format, hint, accent = "leaf", delay = 0 }) {
  const ring = accent === "leaf" ? "from-leaf/30 to-forest/10 text-leaf" : "from-cyan-400/30 to-sky-900/10 text-cyan-300";
  return (
    <GlassCard delay={delay} hover className="group relative overflow-hidden p-5">
      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-leaf/10 blur-2xl transition-all duration-500 group-hover:bg-leaf/25" />
      <div className={`mb-4 inline-flex rounded-2xl bg-gradient-to-br p-3 ${ring}`}>
        <Icon size={22} />
      </div>
      <p className="text-sm text-mist/60">{label}</p>
      <p className="mt-1 text-3xl font-semibold tracking-tight text-white">
        <CountUp value={value} format={format} />
      </p>
      {hint && <p className="mt-1 text-xs text-mist/45">{hint}</p>}
    </GlassCard>
  );
}
