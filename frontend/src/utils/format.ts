export function formatNumber(value: number | null | undefined, maximumFractionDigits = 1) {
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits,
  }).format(value ?? 0);
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "-";
  const normalized = value.includes("T") ? value : `${value}T00:00:00`;
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(new Date(normalized));
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

export function formatBoolean(value: boolean) {
  return value ? "Sim" : "Não";
}
