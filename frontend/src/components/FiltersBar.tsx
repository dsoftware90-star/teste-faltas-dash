import { Filter, RotateCcw, Search } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

import type { FiltrosFalta, TipoQuantidade } from "../types/falta";
import { filtersFromSearchParams, paramsWithFilters } from "../utils/filters";
import { categoriaJustificativaLabel } from "../utils/labels";
import { ActiveFilterChips } from "./ActiveFilterChips";

const CATEGORIAS = ["ATESTADO_MEDICO", "NAO_DESCONTAR", "RELACIONADO_SAUDE", "OUTRO", "VAZIO"];

function boolToSelect(value: boolean | undefined) {
  if (value === undefined) return "";
  return String(value);
}

function selectToBool(value: string) {
  if (value === "") return undefined;
  return value === "true";
}

export function FiltersBar() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const initialFilters = useMemo(() => filtersFromSearchParams(searchParams), [searchParams]);
  const [filters, setFilters] = useState<FiltrosFalta>(initialFilters);

  function setField<K extends keyof FiltrosFalta>(key: K, value: FiltrosFalta[K]) {
    setFilters((current) => ({ ...current, [key]: value === "" ? undefined : value }));
  }

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate({ pathname: location.pathname, search: paramsWithFilters(filters).toString() });
  }

  function clear() {
    setFilters({});
    navigate({ pathname: location.pathname, search: "" });
  }

  return (
    <form onSubmit={apply} className="rounded-lg border border-line bg-white/95 p-3 shadow-sm backdrop-blur">
      <div className="mb-3 flex flex-col gap-3 border-b border-line pb-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-slate-100 p-2 text-slate-600">
            <Filter className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">Filtros globais</p>
            <p className="text-xs text-slate-500">Afetam cards, gráficos e tabelas desta tela.</p>
          </div>
        </div>
        <ActiveFilterChips filters={initialFilters} />
      </div>
      <div className="grid gap-3 lg:grid-cols-[repeat(7,minmax(0,1fr))_auto]">
        <label className="text-xs font-semibold text-slate-600">
          Início
          <input
            type="date"
            value={filters.data_inicio ?? ""}
            onChange={(event) => setField("data_inicio", event.target.value)}
            className="mt-1 w-full rounded-md border border-line px-3 py-2 text-sm font-normal text-ink outline-none focus:border-royal"
          />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Fim
          <input
            type="date"
            value={filters.data_fim ?? ""}
            onChange={(event) => setField("data_fim", event.target.value)}
            className="mt-1 w-full rounded-md border border-line px-3 py-2 text-sm font-normal text-ink outline-none focus:border-royal"
          />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Empresa
          <input
            type="text"
            value={filters.nome_empresa ?? ""}
            onChange={(event) => setField("nome_empresa", event.target.value)}
            placeholder="Apel Matriz"
            className="mt-1 w-full rounded-md border border-line px-3 py-2 text-sm font-normal text-ink outline-none focus:border-royal"
          />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Tipo
          <select
            value={filters.tipo_quantidade ?? ""}
            onChange={(event) =>
              setField("tipo_quantidade", event.target.value ? (event.target.value as TipoQuantidade) : undefined)
            }
            className="mt-1 w-full rounded-md border border-line px-3 py-2 text-sm font-normal text-ink outline-none focus:border-royal"
          >
            <option value="">Todos</option>
            <option value="OCORRENCIA_OU_DIA">Ocorrência/dia</option>
            <option value="HORISTA_OU_AULA">Horista/aula</option>
          </select>
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Categoria
          <select
            value={filters.categoria_justificativa ?? ""}
            onChange={(event) => setField("categoria_justificativa", event.target.value)}
            className="mt-1 w-full rounded-md border border-line px-3 py-2 text-sm font-normal text-ink outline-none focus:border-royal"
          >
            <option value="">Todas</option>
            {CATEGORIAS.map((categoria) => (
              <option key={categoria} value={categoria}>
                {categoriaJustificativaLabel(categoria)}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Aprovado
          <select
            value={boolToSelect(filters.aprovado)}
            onChange={(event) => setField("aprovado", selectToBool(event.target.value))}
            className="mt-1 w-full rounded-md border border-line px-3 py-2 text-sm font-normal text-ink outline-none focus:border-royal"
          >
            <option value="">Todos</option>
            <option value="true">Sim</option>
            <option value="false">Não</option>
          </select>
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Processado
          <select
            value={boolToSelect(filters.processado)}
            onChange={(event) => setField("processado", selectToBool(event.target.value))}
            className="mt-1 w-full rounded-md border border-line px-3 py-2 text-sm font-normal text-ink outline-none focus:border-royal"
          >
            <option value="">Todos</option>
            <option value="true">Sim</option>
            <option value="false">Não</option>
          </select>
        </label>
        <div className="flex items-end gap-2">
          <button
            type="submit"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-ink px-3 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            <Search className="h-4 w-4" />
            Aplicar
          </button>
          <button
            type="button"
            onClick={clear}
            className="inline-flex h-10 items-center justify-center rounded-md border border-line px-3 text-slate-700 transition hover:bg-slate-50"
            title="Limpar filtros"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-3">
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={filters.tem_problema_cadastral === true}
            onChange={(event) => setField("tem_problema_cadastral", event.target.checked ? true : undefined)}
            className="h-4 w-4 rounded border-line text-rose"
          />
          Com problema cadastral
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={filters.tem_pendencia_processamento === true}
            onChange={(event) => setField("tem_pendencia_processamento", event.target.checked ? true : undefined)}
            className="h-4 w-4 rounded border-line text-amber"
          />
          Com pendência de processamento
        </label>
      </div>
    </form>
  );
}
