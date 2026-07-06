import { useQuery } from "@tanstack/react-query";
import type { LucideIcon } from "lucide-react";
import { AlertTriangle, Clock3, ListChecks, Search } from "lucide-react";
import { FormEvent, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

import { ErrorState } from "../components/ErrorState";
import { FaltasTable } from "../components/FaltasTable";
import { FiltersBar } from "../components/FiltersBar";
import { LoadingState } from "../components/LoadingState";
import { PageHeader } from "../components/PageHeader";
import { Panel } from "../components/Panel";
import { listFaltas } from "../services/api";
import { formatNumber } from "../utils/format";
import { filtersFromSearchParams, paramsWithFilters } from "../utils/filters";

export function FaltasTablePage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const filters = filtersFromSearchParams(searchParams);
  const [nome, setNome] = useState(filters.nome_colaborador ?? "");
  const [matricula, setMatricula] = useState(filters.matricula_colaborador ?? "");

  const faltasQuery = useQuery({
    queryKey: ["faltas", searchParams.toString()],
    queryFn: () => listFaltas(filters),
  });
  const items = faltasQuery.data?.items ?? [];
  const problemas = items.filter((item) => item.tem_problema_cadastral).length;
  const pendencias = items.filter((item) => item.tem_pendencia_processamento).length;

  function applySearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate({
      pathname: location.pathname,
      search: paramsWithFilters({ ...filters, nome_colaborador: nome, matricula_colaborador: matricula }).toString(),
    });
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Rastreabilidade"
        title="Registros de Faltas"
        description="Consulta analítica dos registros que compõem as métricas executivas, com rastreabilidade para o detalhe individual."
      />
      <FiltersBar />
      <Panel title="Busca direta" description="Use nome ou matrícula para chegar rapidamente ao histórico de uma pessoa.">
        <form onSubmit={applySearch} className="grid gap-3 md:grid-cols-[1fr_180px_auto]">
          <input
            value={nome}
            onChange={(event) => setNome(event.target.value)}
            placeholder="Buscar colaborador"
            className="rounded-md border border-line px-3 py-2 text-sm text-ink outline-none focus:border-royal"
          />
          <input
            value={matricula}
            onChange={(event) => setMatricula(event.target.value)}
            placeholder="Matrícula"
            className="rounded-md border border-line px-3 py-2 text-sm text-ink outline-none focus:border-royal"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
          >
            <Search className="h-4 w-4" />
            Buscar
          </button>
        </form>
      </Panel>
      <div className="grid gap-4 md:grid-cols-3">
        <ResultCard title="Registros encontrados" value={formatNumber(faltasQuery.data?.total ?? 0, 0)} icon={ListChecks} tone="ink" />
        <ResultCard title="Pendências operacionais" value={formatNumber(pendencias, 0)} icon={Clock3} tone="amber" />
        <ResultCard title="Problemas cadastrais" value={formatNumber(problemas, 0)} icon={AlertTriangle} tone="rose" />
      </div>
      <Panel title="Tabela analítica" description="Ordene as colunas e abra qualquer registro para ver o detalhe completo.">
        {faltasQuery.isLoading ? <LoadingState /> : null}
        {faltasQuery.isError ? <ErrorState /> : null}
        {faltasQuery.data ? <FaltasTable data={faltasQuery.data.items} /> : null}
      </Panel>
    </div>
  );
}

function ResultCard({
  title,
  value,
  icon: Icon,
  tone,
}: {
  title: string;
  value: string;
  icon: LucideIcon;
  tone: "ink" | "amber" | "rose";
}) {
  const classes = {
    ink: "bg-slate-50 text-ink ring-slate-200",
    amber: "bg-amber-50 text-amber ring-amber-100",
    rose: "bg-rose-50 text-rose ring-rose-100",
  };

  return (
    <div className="rounded-lg border border-line bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-semibold text-ink">{value}</p>
        </div>
        <span className={`rounded-lg p-2 ring-1 ${classes[tone]}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}
