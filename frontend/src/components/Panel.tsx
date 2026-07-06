type PanelProps = {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  tone?: "default" | "quiet";
};

export function Panel({ title, description, actions, children, tone = "default" }: PanelProps) {
  return (
    <section className={`min-w-0 rounded-lg border border-line bg-white shadow-sm ${tone === "quiet" ? "" : "transition hover:shadow-card"}`}>
      <div className="flex flex-col gap-3 border-b border-line px-4 py-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-ink">{title}</h2>
          {description ? <p className="mt-1 text-sm leading-5 text-slate-600">{description}</p> : null}
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}
