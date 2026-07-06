import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

type MetricCardProps = {
  label: string;
  value: string;
  description: string;
  icon: LucideIcon;
  tone: "ocean" | "royal" | "amber" | "rose" | "ink";
  to?: string;
  meta?: string;
};

const toneClasses = {
  ocean: "bg-teal-50 text-ocean border-teal-100",
  royal: "bg-blue-50 text-royal border-blue-100",
  amber: "bg-amber-50 text-amber border-amber-100",
  rose: "bg-rose-50 text-rose border-rose-100",
  ink: "bg-slate-50 text-ink border-slate-200",
};

export function MetricCard({ label, value, description, icon: Icon, tone, to, meta }: MetricCardProps) {
  const content = (
    <div className="group h-full rounded-lg border border-line bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-normal text-ink">{value}</p>
        </div>
        <span className={`rounded-lg border p-2 transition group-hover:scale-105 ${toneClasses[tone]}`}>
          <Icon aria-hidden="true" className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-3 text-sm leading-5 text-slate-600">{description}</p>
      {meta ? <p className="mt-3 text-xs font-semibold text-slate-500">{meta}</p> : null}
    </div>
  );

  if (!to) {
    return content;
  }

  return (
    <Link aria-label={`Abrir registros de ${label}`} to={to} className="block h-full">
      {content}
    </Link>
  );
}
