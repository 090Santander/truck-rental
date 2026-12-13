import { ROLES } from "../utils.js";

export default function RoleBadge({ rol }) {
  const r = ROLES[rol] || ROLES.CLIENTE;
  return (
    <span className={`inline-flex items-center rounded-full bg-gradient-to-r px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${r.color}`}>
      {r.label}
    </span>
  );
}
