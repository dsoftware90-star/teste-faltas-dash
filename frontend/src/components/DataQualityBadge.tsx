import { AlertTriangle, CheckCircle2, Clock3 } from "lucide-react";

type DataQualityBadgeProps = {
  cadastral: boolean;
  pending: boolean;
};

export function DataQualityBadge({ cadastral, pending }: DataQualityBadgeProps) {
  const badges = [];

  if (pending) {
    badges.push(
      <span key="pending" className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber ring-1 ring-amber-100">
        <Clock3 className="h-3.5 w-3.5" />
        Pendência operacional
      </span>,
    );
  }

  if (cadastral) {
    badges.push(
      <span key="cadastral" className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose ring-1 ring-rose-100">
        <AlertTriangle className="h-3.5 w-3.5" />
        Problema cadastral
      </span>,
    );
  }

  if (badges.length) {
    return <span className="inline-flex flex-wrap gap-1.5">{badges}</span>;
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-ocean ring-1 ring-teal-100">
      <CheckCircle2 className="h-3.5 w-3.5" />
      Sem alerta
    </span>
  );
}
