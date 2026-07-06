export function ErrorState({ label = "Não foi possível carregar os dados." }: { label?: string }) {
  return (
    <div className="rounded-lg border border-rose-100 bg-rose-50 p-4 text-sm font-semibold text-rose">
      {label}
    </div>
  );
}
