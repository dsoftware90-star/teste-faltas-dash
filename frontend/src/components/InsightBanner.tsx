import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

type InsightBannerProps = {
  title: string;
  description: string;
  value?: string;
  icon: LucideIcon;
  intent: "neutral" | "info" | "warning" | "danger" | "success";
  to?: string;
  actionLabel?: string;
};

const intentClasses = {
  neutral: "border-slate-200 bg-white text-ink",
  info: "border-blue-100 bg-blue-50/80 text-royal",
  warning: "border-amber-100 bg-amber-50/85 text-amber",
  danger: "border-rose-100 bg-rose-50/85 text-rose",
  success: "border-teal-100 bg-teal-50/85 text-ocean",
};

export function InsightBanner({
  title,
  description,
  value,
  icon: Icon,
  intent,
  to,
  actionLabel = "Ver registros",
}: InsightBannerProps) {
  const content = (
    <div className={`group flex h-full min-h-[112px] flex-col justify-between rounded-lg border p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-card ${intentClasses[intent]}`}>
      <div className="flex items-start gap-3">
        <span className="rounded-lg bg-white/75 p-2 shadow-sm ring-1 ring-black/5">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            {value ? <span className="text-2xl font-semibold tracking-normal text-ink">{value}</span> : null}
            <h3 className="text-sm font-semibold text-ink">{title}</h3>
          </div>
          <p className="mt-1 text-sm leading-5 text-slate-600">{description}</p>
        </div>
      </div>
      {to ? (
        <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-ink">
          {actionLabel}
          <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
        </span>
      ) : null}
    </div>
  );

  if (!to) return content;

  return (
    <Link to={to} className="block h-full">
      {content}
    </Link>
  );
}
