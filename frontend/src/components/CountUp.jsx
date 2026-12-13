import { animate, useMotionValue, useTransform, motion } from "framer-motion";
import { useEffect } from "react";

/** Número que sube animado desde 0 hasta su valor. */
export default function CountUp({ value = 0, format = (n) => Math.round(n).toLocaleString("es-CL") }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => format(v));
  useEffect(() => {
    const c = animate(mv, value, { duration: 1.4, ease: [0.22, 1, 0.36, 1] });
    return c.stop;
  }, [value]);
  return <motion.span>{text}</motion.span>;
}
