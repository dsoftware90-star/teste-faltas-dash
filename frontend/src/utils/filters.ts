import type { FiltrosFalta } from "../types/falta";

const FILTER_KEYS: Array<keyof FiltrosFalta> = [
  "data_inicio",
  "data_fim",
  "nome_empresa",
  "nome_colaborador",
  "matricula_colaborador",
  "tipo_quantidade",
  "categoria_justificativa",
  "aprovado",
  "processado",
  "tem_problema_cadastral",
  "tem_pendencia_processamento",
];

const BOOLEAN_KEYS = new Set<keyof FiltrosFalta>([
  "aprovado",
  "processado",
  "tem_problema_cadastral",
  "tem_pendencia_processamento",
]);

export function filtersFromSearchParams(searchParams: URLSearchParams): FiltrosFalta {
  const filters: FiltrosFalta = {};

  FILTER_KEYS.forEach((key) => {
    const value = searchParams.get(key);
    if (!value) return;
    if (BOOLEAN_KEYS.has(key)) {
      filters[key] = (value === "true") as never;
    } else {
      filters[key] = value as never;
    }
  });

  return filters;
}

export function paramsWithFilters(filters: FiltrosFalta) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });
  return params;
}

export function urlWithFilters(path: string, filters: FiltrosFalta) {
  const params = paramsWithFilters(filters).toString();
  return params ? `${path}?${params}` : path;
}
