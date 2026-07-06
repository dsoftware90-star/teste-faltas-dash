import { X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import type { FiltrosFalta } from "../types/falta";
import { filterChipLabel } from "../utils/labels";

export function ActiveFilterChips({ filters }: { filters: FiltrosFalta }) {
  const location = useLocation();
  const entries = Object.entries(filters).filter(([, value]) => value !== undefined && value !== null && value !== "");

  if (!entries.length) {
    return (
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-600">Sem filtros ativos</span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {entries.map(([key, value]) => (
        <span key={key} className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-line">
          {filterChipLabel(key as keyof FiltrosFalta, value)}
        </span>
      ))}
      <Link
        to={location.pathname}
        className="inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-slate-700"
      >
        <X className="h-3.5 w-3.5" />
        Limpar
      </Link>
    </div>
  );
}
