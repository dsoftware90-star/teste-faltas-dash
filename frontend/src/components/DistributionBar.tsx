import { Link } from "react-router-dom";

export type DistributionBarItem = {
  label: string;
  value: number;
  percentage: number;
  tone: "ocean" | "royal" | "amber" | "rose" | "violet" | "ink";
  to?: string;
};

const fillClasses = {
  ocean: "bg-ocean",
  royal: "bg-royal",
  amber: "bg-amber",
  rose: "bg-rose",
  violet: "bg-violet",
  ink: "bg-ink",
};

const textClasses = {
  ocean: "text-ocean",
  royal: "text-royal",
  amber: "text-amber",
  rose: "text-rose",
  violet: "text-violet",
  ink: "text-ink",
};

export function DistributionBar({ items, compact = false }: { items: DistributionBarItem[]; compact?: boolean }) {
  if (!items.length) {
    return <div className="rounded-lg border border-dashed border-line p-5 text-sm text-slate-600">Sem dados para exibir.</div>;
  }

  return (
    <div className={compact ? "space-y-3" : "space-y-4"}>
      {items.map((item) => {
        const row = (
          <div className="group">
            <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
              <span className="min-w-0 truncate font-semibold text-ink" title={item.label}>{item.label}</span>
              <span className={`whitespace-nowrap font-semibold ${textClasses[item.tone]}`}>
                {item.value.toLocaleString("pt-BR")} · {item.percentage.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200/70">
              <div
                className={`h-full rounded-full transition-all duration-500 group-hover:brightness-95 ${fillClasses[item.tone]}`}
                style={{ width: `${Math.max(Math.min(item.percentage, 100), item.value > 0 ? 3 : 0)}%` }}
              />
            </div>
          </div>
        );

        if (!item.to) return <div key={item.label}>{row}</div>;
        return (
          <Link key={item.label} to={item.to} className="-m-1 block rounded-md p-1 transition hover:bg-slate-50">
            {row}
          </Link>
        );
      })}
    </div>
  );
}
