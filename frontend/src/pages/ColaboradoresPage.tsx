import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ArrowDownWideNarrow, Clock3, ListChecks, UsersRound } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { ErrorState } from "../components/ErrorState";
import { FiltersBar } from "../components/FiltersBar";
import { LoadingState } from "../components/LoadingState";
import { MetricCard } from "../components/MetricCard";
import { PageHeader } from "../components/PageHeader";
import { Panel } from "../components/Panel";
import { getColaboradores } from "../services/api";
import type { ColaboradorMetricas, FiltrosFalta } from "../types/falta";
import { formatNumber } from "../utils/format";
import { filtersFromSearchParams, urlWithFilters } from "../utils/filters";
import { categoriaJustificativaLabel } from "../utils/labels";

type SortKey = "total_registros" | "total_horas_aulas" | "total_ocorrencias_dias";

const sortOptions: Array<{ key: SortKey; label: string }> = [
  { key: "total_registros", label: "Registros" },
  { key: "total_horas_aulas", label: "Horas/aulas" },
  { key: "total_ocorrencias_dias", label: "Ocorrências/dias" },
];

export function ColaboradoresPage() {
  const [searchParams] = useSearchParams();
  const filters = filtersFromSearchParams(searchParams);
  const [sortKey, setSortKey] = useState<SortKey>("total_registros");
  const rankingQuery = useQuery({
    queryKey: ["colaboradores-page", searchParams.toString()],
    queryFn: () => getColaboradores(filters),
  });

  const rows = useMemo(() => {
    const data = rankingQuery.data ?? [];
    return [...data].sort((a, b) => Number(b[sortKey]) - Number(a[sortKey]));
  }, [rankingQuery.data, sortKey]);
  const totals = useMemo(() => {
    const registros = rows.reduce((sum, item) => sum + item.total_registros, 0);
    const top3 = rows.slice(0, 3).reduce((sum, item) => sum + item.total_registros, 0);
    const pendencias = rows.reduce((sum, item) => sum + item.total_pendencias_processamento, 0);
    const problemas = rows.reduce((sum, item) => sum + item.total_problemas_cadastrais, 0);
    return { registros, top3, pendencias, problemas };
  }, [rows]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Diagnóstico"
        title="Ranking de Colaboradores"
        description="Concentração de faltas por pessoa, com separação entre registros, ocorrências/dias, horas/aulas e alertas."
      />
      <FiltersBar />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Colaboradores no ranking"
          value={formatNumber(rows.length, 0)}
          description="Pessoas com falta no recorte atual."
          icon={UsersRound}
          tone="royal"
        />
        <MetricCard
          label="Registros no ranking"
          value={formatNumber(totals.registros, 0)}
          description="Base usada para medir concentração."
          icon={ListChecks}
          tone="ink"
        />
        <MetricCard
          label="Top 3 do recorte"
          value={`${formatNumber(totals.registros ? (totals.top3 / totals.registros) * 100 : 0, 1)}%`}
          description="Participação dos três primeiros por registros."
          icon={ArrowDownWideNarrow}
          tone="ocean"
        />
        <MetricCard
          label="Alertas no ranking"
          value={`${formatNumber(totals.pendencias, 0)} / ${formatNumber(totals.problemas, 0)}`}
          description="Pendências operacionais / problemas cadastrais."
          icon={totals.problemas ? AlertTriangle : Clock3}
          tone={totals.problemas ? "rose" : "amber"}
        />
      </div>
      <Panel
        title="Critério de concentração"
        description="Alterne o critério para identificar concentração por volume, por carga horária ou por ocorrência/dia."
      >
        <div className="flex flex-wrap gap-2">
          {sortOptions.map((option) => (
            <button
              type="button"
              key={option.key}
              onClick={() => setSortKey(option.key)}
              className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold ${
                sortKey === option.key
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <ArrowDownWideNarrow className="h-4 w-4" />
              {option.label}
            </button>
          ))}
        </div>
      </Panel>
      <Panel title={`Colaboradores encontrados: ${rows.length}`} description="Clique no nome para abrir os registros filtrados do colaborador.">
        {rankingQuery.isLoading ? <LoadingState /> : null}
        {rankingQuery.isError ? <ErrorState /> : null}
        {rankingQuery.data ? <ColaboradoresTable rows={rows} filters={filters} /> : null}
      </Panel>
    </div>
  );
}

function ColaboradoresTable({ rows, filters }: { rows: ColaboradorMetricas[]; filters: FiltrosFalta }) {
  if (!rows.length) {
    return <div className="rounded-lg border border-dashed border-line p-6 text-sm text-slate-600">Nenhum colaborador encontrado.</div>;
  }

  return (
    <div className="overflow-hidden rounded-lg border border-line">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-line text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-3 py-3 text-left text-xs font-semibold uppercase text-slate-500">Colaborador</th>
              <th className="px-3 py-3 text-left text-xs font-semibold uppercase text-slate-500">Matrícula</th>
              <th className="px-3 py-3 text-right text-xs font-semibold uppercase text-slate-500">Registros</th>
              <th className="px-3 py-3 text-right text-xs font-semibold uppercase text-slate-500">Ocorrências/dias</th>
              <th className="px-3 py-3 text-right text-xs font-semibold uppercase text-slate-500">Horas/aulas</th>
              <th className="px-3 py-3 text-right text-xs font-semibold uppercase text-slate-500">Pendências</th>
              <th className="px-3 py-3 text-right text-xs font-semibold uppercase text-slate-500">Problemas</th>
              <th className="px-3 py-3 text-left text-xs font-semibold uppercase text-slate-500">Categoria comum</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-white">
            {rows.map((row) => (
              <tr key={`${row.id_colaborador}-${row.matricula_colaborador}`} className="hover:bg-slate-50">
                <td className="whitespace-nowrap px-3 py-3 font-semibold text-ink">
                  <Link
                    to={urlWithFilters("/faltas", {
                      ...filters,
                      nome_colaborador: row.nome_colaborador ?? undefined,
                    })}
                    className="hover:text-royal"
                  >
                    {row.nome_colaborador ?? "-"}
                  </Link>
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-slate-700">{row.matricula_colaborador ?? "-"}</td>
                <td className="whitespace-nowrap px-3 py-3 text-right text-slate-700">{formatNumber(row.total_registros, 0)}</td>
                <td className="whitespace-nowrap px-3 py-3 text-right text-slate-700">{formatNumber(row.total_ocorrencias_dias)}</td>
                <td className="whitespace-nowrap px-3 py-3 text-right text-slate-700">{formatNumber(row.total_horas_aulas)}</td>
                <td className="whitespace-nowrap px-3 py-3 text-right text-amber">{formatNumber(row.total_pendencias_processamento, 0)}</td>
                <td className="whitespace-nowrap px-3 py-3 text-right text-rose">{formatNumber(row.total_problemas_cadastrais, 0)}</td>
                <td className="whitespace-nowrap px-3 py-3 text-slate-700">{categoriaJustificativaLabel(row.categoria_mais_comum)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
