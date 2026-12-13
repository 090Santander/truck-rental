import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, XCircle } from "lucide-react";
import { useEffect } from "react";

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 4200);
    return () => clearTimeout(t);
  }, [toast]);
  return (
    <div className="fixed bottom-6 right-6 z-[60]">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.msg}
            initial={{ opacity: 0, y: 30, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }}
            className={`glass flex max-w-sm items-start gap-3 rounded-2xl px-5 py-4 ${toast.tipo === "error" ? "border-red-400/40" : "border-leaf/40"}`}
          >
            {toast.tipo === "error" ? <XCircle className="mt-0.5 shrink-0 text-red-400" size={20} /> : <CheckCircle2 className="mt-0.5 shrink-0 text-leaf" size={20} />}
            <p className="text-sm text-white">{toast.msg}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
