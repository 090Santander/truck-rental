import { motion } from "framer-motion";

export default function PageHeader({ kicker, title, subtitle, children }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
        {kicker && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-leaf">{kicker}</p>}
        <h1 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 text-mist/55">{subtitle}</p>}
      </motion.div>
      {children}
    </div>
  );
}
