import type {
  CategoriaMetricas,
  ColaboradorMetricas,
  DiaSemanaMetricas,
  Falta,
  FaltasResponse,
  FiltrosFalta,
  LinhaTempoItem,
  QualidadeMetricas,
  ResumoMetricas,
} from "../types/falta";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export function buildQuery(filters: FiltrosFalta = {}) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }
    params.set(key, String(value));
  });

  const query = params.toString();
  return query ? `?${query}` : "";
}

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`);

  if (!response.ok) {
    throw new Error(`Erro ${response.status} ao consultar ${path}`);
  }

  return response.json() as Promise<T>;
}

export function listFaltas(filters: FiltrosFalta = {}) {
  return request<FaltasResponse>(`/faltas${buildQuery(filters)}`);
}

export function getFalta(idFalta: string | number) {
  return request<Falta>(`/faltas/${idFalta}`);
}

export function getResumo(filters: FiltrosFalta = {}) {
  return request<ResumoMetricas>(`/metricas/resumo${buildQuery(filters)}`);
}

export function getLinhaTempo(filters: FiltrosFalta = {}, granularidade: "dia" | "mes" = "mes") {
  return request<LinhaTempoItem[]>(`/metricas/linha-tempo${buildQuery({ ...filters, granularidade } as FiltrosFalta)}`);
}

export function getColaboradores(filters: FiltrosFalta = {}) {
  return request<ColaboradorMetricas[]>(`/metricas/colaboradores${buildQuery(filters)}`);
}

export function getCategorias(filters: FiltrosFalta = {}) {
  return request<CategoriaMetricas[]>(`/metricas/categorias${buildQuery(filters)}`);
}

export function getQualidade(filters: FiltrosFalta = {}) {
  return request<QualidadeMetricas>(`/metricas/qualidade${buildQuery(filters)}`);
}

export function getDiaSemana(filters: FiltrosFalta = {}) {
  return request<DiaSemanaMetricas[]>(`/metricas/dia-semana${buildQuery(filters)}`);
}
