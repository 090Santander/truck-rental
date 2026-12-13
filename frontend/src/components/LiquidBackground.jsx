/** Fondo animado: manchas de "líquido" que se deforman y se desplazan detrás del vidrio. */
export default function LiquidBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink">
      <div className="absolute -left-40 -top-40 h-[42rem] w-[42rem] animate-blob bg-gradient-to-br from-forest via-leaf/60 to-transparent opacity-40 blur-3xl" />
      <div className="absolute -bottom-52 right-[-10rem] h-[46rem] w-[46rem] animate-blob bg-gradient-to-tr from-cyan-500/50 via-forest to-transparent opacity-35 blur-3xl [animation-delay:-6s]" />
      <div className="absolute left-1/3 top-1/3 h-[30rem] w-[30rem] animate-blob bg-gradient-to-r from-leaf/40 to-emerald-900/10 opacity-25 blur-3xl [animation-delay:-12s]" />
      <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
    </div>
  );
}
