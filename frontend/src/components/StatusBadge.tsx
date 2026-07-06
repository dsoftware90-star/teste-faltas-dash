type StatusBadgeProps = {
  active: boolean;
  trueLabel: string;
  falseLabel: string;
  intent?: "success" | "warning" | "danger" | "neutral";
};

const intentClasses = {
  success: "bg-teal-50 text-ocean ring-teal-100",
  warning: "bg-amber-50 text-amber ring-amber-100",
  danger: "bg-rose-50 text-rose ring-rose-100",
  neutral: "bg-slate-100 text-slate-700 ring-slate-200",
};

export function StatusBadge({ active, trueLabel, falseLabel, intent = "neutral" }: StatusBadgeProps) {
  const label = active ? trueLabel : falseLabel;
  const classes = active ? intentClasses[intent] : intentClasses.neutral;

  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${classes}`}>
      {label}
    </span>
  );
}
