export function LoadingState({ label = "Carregando dados" }: { label?: string }) {
  return (
    <div className="rounded-lg border border-line bg-white p-6 text-sm font-medium text-slate-600 shadow-sm">
      {label}...
    </div>
  );
}
