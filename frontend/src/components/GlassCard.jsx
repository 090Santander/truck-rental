import { motion } from "framer-motion";

export default function GlassCard({ children, className = "", delay = 0, hover = false, ...rest }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={hover ? { y: -4 } : undefined}
      className={`glass rounded-3xl ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
