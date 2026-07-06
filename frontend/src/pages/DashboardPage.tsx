import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileWarning,
  Hourglass,
  ListChecks,
  UserRoundCheck,
  UsersRound,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Link, useSearchParams } from "react-router-dom";

import { DistributionBar } from "../components/DistributionBar";
import { ErrorState } from "../components/ErrorState";
import { FiltersBar } from "../components/FiltersBar";
import { InsightBanner } from "../components/InsightBanner";
import { LoadingState } from "../components/LoadingState";
import { MetricCard } from "../components/MetricCard";
import { PageHeader } from "../components/PageHeader";
import { Panel } from "../components/Panel";
import { getCategorias, getColaboradores, getLinhaTempo, getResumo, listFaltas } from "../services/api";
import type { ColaboradorMetricas, FiltrosFalta, LinhaTempoItem } from "../types/falta";
import { formatNumber } from "../utils/format";
import { filtersFromSearchParams, urlWithFilters } from "../utils/filters";
import { categoriaJustificativaLabel, tipoQuantidadeLabel } from "../utils/labels";

type RankingMetric = "total_registros" | "total_horas_aulas" | "total_ocorrencias_dias";

const rankingOptions: Array<{ key: RankingMetric; label: string; tone: "ink" | "royal" | "ocean" }> = [
  { key: "total_registros", label: "Registros", tone: "ink" },
  { key: "total_horas_aulas", label: "Horas/aulas", tone: "royal" },
  { key: "total_ocorrencias_dias", label: "Ocorrências/dias", tone: "ocean" },
];

function percentage(value: number, total: number) {
  if (!total) return 0;
  return (value / total) * 100;
}

function shortDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "UTC" }).format(date);
}

export function DashboardPage() {
  const [searchParams] = useSearchParams();
  const [rankingMetric, setRankingMetric] = useState<RankingMetric>("total_registros");
  const filters = filtersFromSearchParams(searchParams);
  const filtersKey = searchParams.toString();

  const resumoQuery = useQuery({ queryKey: ["resumo", filtersKey], queryFn: () => getResumo(filters) });
  const timelineQuery = useQuery({
    queryKey: ["linha-tempo", filtersKey, "dia"],
    queryFn: () => getLinhaTempo(filters, "dia"),
  });
  const colaboradoresQuery = useQuery({
    queryKey: ["colaboradores", filtersKey],
    queryFn: () => getColaboradores(filters),
  });
  const categoriasQuery = useQuery({ queryKey: ["categorias", filtersKey], queryFn: () => getCategorias(filters) });
  const faltasQuery = useQuery({ queryKey: ["faltas-dashboard", filtersKey], queryFn: () => listFaltas(filters) });

  const topColaboradores = useMemo(() => {
    const data = colaboradoresQuery.data ?? [];
    return [...data].sort((a, b) => Number(b[rankingMetric]) - Number(a[rankingMetric])).slice(0, 7);
  }, [colaboradoresQuery.data, rankingMetric]);

  const peakDays = useMemo(() => {
    const data = timelineQuery.data ?? [];
    return [...data].sort((a, b) => b.total_registros - a.total_registros).slice(0, 4);
  }, [timelineQuery.data]);

  if (resumoQuery.isLoading) {
    return <LoadingState label="Carregando dashboard" />;
  }

  if (resumoQuery.isError || !resumoQuery.data) {
    return <ErrorState label="Não foi possível carregar o resumo executivo." />;
  }

  const resumo = resumoQuery.data;
  const faltas = faltasQuery.data?.items ?? [];
  const totalRegistros = resumo.total_registros;
  const horasCount = faltas.filter((item) => item.tipo_quantidade === "HORISTA_OU_AULA").length;
  const ocorrenciasCount = faltas.filter((item) => item.tipo_quantidade === "OCORRENCIA_OU_DIA").length;
  const top3 = (colaboradoresQuery.data ?? []).slice(0, 3).reduce((sum, item) => sum + item.total_registros, 0);
  const pendencyRate = percentage(resumo.total_aprovadas_nao_processadas, totalRegistros);
  const cadastralRate = percentage(resumo.total_problemas_cadastrais, totalRegistros);

  const primaryCards = [
    {
      label: "Total de faltas",
      value: formatNumber(resumo.total_registros, 0),
      description: "Registros encontrados no recorte atual.",
      icon: ListChecks,
      tone: "ink" as const,
      to: urlWithFilters("/faltas", filters),
      meta: "Cada linha representa uma falta.",
    },
    {
      label: "Colaboradores com falta",
      value: formatNumber(resumo.total_colaboradores, 0),
      description: "Pessoas distintas com pelo menos um registro.",
      icon: UsersRound,
      tone: "royal" as const,
      to: urlWithFilters("/colaboradores", filters),
      meta: `${formatNumber(percentage(resumo.total_colaboradores, Math.max(resumo.total_registros, 1)), 1)} por 100 registros`,
    },
    {
      label: "Ocorrências/dias",
      value: formatNumber(resumo.total_ocorrencias_dias),
      description: "Quantidade de faltas por ocorrência ou dia.",
      icon: CalendarDays,
      tone: "ocean" as const,
      to: urlWithFilters("/faltas", { ...filters, tipo_quantidade: "OCORRENCIA_OU_DIA" }),
      meta: "Não soma com horas/aulas.",
    },
    {
      label: "Horas/aulas",
      value: formatNumber(resumo.total_horas_aulas),
      description: "Volume de faltas horistas, aulas ou períodos.",
      icon: Hourglass,
      tone: "royal" as const,
      to: urlWithFilters("/faltas", { ...filters, tipo_quantidade: "HORISTA_OU_AULA" }),
      meta: "Mantido em métrica própria.",
    },
  ];

  const secondaryCards = [
    {
      label: "Faltas aprovadas",
      value: formatNumber(resumo.total_aprovadas, 0),
      description: "Registros aprovados no fluxo.",
      icon: CheckCircle2,
      tone: "ocean" as const,
      to: urlWithFilters("/faltas", { ...filters, aprovado: true }),
    },
    {
      label: "Faltas processadas",
      value: formatNumber(resumo.total_processadas, 0),
      description: "Registros já processados.",
      icon: UserRoundCheck,
      tone: "ink" as const,
      to: urlWithFilters("/faltas", { ...filters, processado: true }),
    },
    {
      label: "Motivos ausentes",
      value: formatNumber(resumo.total_motivo_ausente, 0),
      description: "Principal problema cadastral da base.",
      icon: FileWarning,
      tone: "rose" as const,
      to: urlWithFilters("/auditoria", filters),
    },
    {
      label: "Datas inconsistentes",
      value: formatNumber(resumo.total_datas_invalidas, 0),
      description: "Registros com período inválido.",
      icon: CalendarDays,
      tone: "rose" as const,
      to: urlWithFilters("/auditoria", filters),
    },
  ];

  const typeDistribution = [
    {
      label: tipoQuantidadeLabel("HORISTA_OU_AULA"),
      value: horasCount,
      percentage: percentage(horasCount, faltas.length),
      tone: "royal" as const,
      to: urlWithFilters("/faltas", { ...filters, tipo_quantidade: "HORISTA_OU_AULA" }),
    },
    {
      label: tipoQuantidadeLabel("OCORRENCIA_OU_DIA"),
      value: ocorrenciasCount,
      percentage: percentage(ocorrenciasCount, faltas.length),
      tone: "ocean" as const,
      to: urlWithFilters("/faltas", { ...filters, tipo_quantidade: "OCORRENCIA_OU_DIA" }),
    },
  ];

  const categoryDistribution = (categoriasQuery.data ?? []).map((item, index) => ({
    label: categoriaJustificativaLabel(item.categoria),
    value: item.total_registros,
    percentage: percentage(item.total_registros, totalRegistros),
    tone: (index === 0 ? "royal" : index === 1 ? "ocean" : index === 2 ? "violet" : "ink") as "royal" | "ocean" | "violet" | "ink",
    to: urlWithFilters("/faltas", { ...filters, categoria_justificativa: item.categoria }),
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Resumo geral"
        title="Visão Executiva de Faltas"
        description="Leitura em camadas: tamanho do cenário, evolução diária, concentração por colaborador, composição das faltas e pontos que pedem ação."
      />
      <FiltersBar />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {primaryCards.map((card) => (
          <MetricCard key={card.label} {...card} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <InsightBanner
          title="Aprovadas e não processadas"
          value={formatNumber(resumo.total_aprovadas_nao_processadas, 0)}
          description={`${formatNumber(pendencyRate, 1)}% dos registros aprovados ainda dependem de processamento. Isso é pendência operacional, não erro cadastral.`}
          icon={Clock3}
          intent="warning"
          to={urlWithFilters("/faltas", { ...filters, tem_pendencia_processamento: true })}
        />
        <InsightBanner
          title="Problemas cadastrais"
          value={formatNumber(resumo.total_problemas_cadastrais, 0)}
          description={`${formatNumber(cadastralRate, 1)}% dos registros têm alguma inconsistência de cadastro ou preenchimento.`}
          icon={AlertTriangle}
          intent="danger"
          to={urlWithFilters("/auditoria", filters)}
          actionLabel="Abrir auditoria"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {secondaryCards.map((card) => (
          <MetricCard key={card.label} {...card} />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.55fr_0.85fr]">
        <Panel
          title="Evolução diária"
          description="Registros por dia. As quantidades de ocorrências/dias e horas/aulas aparecem como contexto, sem serem somadas."
        >
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timelineQuery.data ?? []} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#e5edf5" />
                <XAxis dataKey="periodo" tickFormatter={shortDate} tick={{ fontSize: 11, fill: "#64748b" }} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} tickLine={false} axisLine={false} />
                <Tooltip
                  labelFormatter={(label) => `Data: ${shortDate(String(label))}`}
                  formatter={(value, name) => [formatNumber(Number(value), 0), name === "total_registros" ? "Registros" : name]}
                />
                <Bar dataKey="total_registros" name="Registros" fill="#18202f" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Dias de pico" description="Datas com maior volume de registros no recorte.">
          <PeakDaysList data={peakDays} filters={filters} />
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <Panel
          title="Concentração por colaborador"
          description={`Top 3 concentram ${formatNumber(percentage(top3, totalRegistros), 1)}% dos registros filtrados.`}
          actions={
            <div className="flex flex-wrap gap-1">
              {rankingOptions.map((option) => (
                <button
                  type="button"
                  key={option.key}
                  onClick={() => setRankingMetric(option.key)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                    rankingMetric === option.key ? "bg-ink text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          }
        >
          <TopColaboradoresList data={topColaboradores} metric={rankingMetric} filters={filters} />
        </Panel>

        <div className="grid gap-5">
          <Panel title="Tipo de quantidade" description="Leitura de mix sem misturar unidades.">
            <DistributionBar items={typeDistribution} />
          </Panel>
          <Panel title="Categoria de justificativa" description="Natureza dos registros no recorte filtrado.">
            <DistributionBar items={categoryDistribution} compact />
          </Panel>
        </div>
      </div>

      <Panel title="Próximas ações" description="Atalhos para sair do resumo e investigar a base que compõe cada número.">
        <div className="grid gap-3 md:grid-cols-3">
          <ActionLink
            to={urlWithFilters("/auditoria", filters)}
            title="Separar erro de pendência"
            description="Ver problemas cadastrais e pendências operacionais em trilhas independentes."
          />
          <ActionLink
            to={urlWithFilters("/colaboradores", filters)}
            title="Investigar concentração"
            description="Ordenar colaboradores por registros, horas/aulas ou ocorrências/dias."
          />
          <ActionLink
            to={urlWithFilters("/faltas", filters)}
            title="Abrir registros"
            description="Consultar a tabela analítica e chegar ao detalhe individual da falta."
          />
        </div>
      </Panel>
    </div>
  );
}

function PeakDaysList({ data, filters }: { data: LinhaTempoItem[]; filters: FiltrosFalta }) {
  if (!data.length) {
    return <div className="rounded-lg border border-dashed border-line p-6 text-sm text-slate-600">Sem datas no recorte.</div>;
  }

  return (
    <div className="space-y-3">
      {data.map((item, index) => (
        <Link
          key={item.periodo}
          to={urlWithFilters("/faltas", { ...filters, data_inicio: item.periodo, data_fim: item.periodo })}
          className="flex items-center justify-between gap-3 rounded-lg border border-line bg-slate-50/70 p-3 transition hover:border-slate-300 hover:bg-white"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white text-xs font-semibold text-slate-600 ring-1 ring-line">
              {index + 1}
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">{shortDate(item.periodo)}</p>
              <p className="text-xs text-slate-500">
                {formatNumber(item.total_ocorrencias_dias)} oc./dia · {formatNumber(item.total_horas_aulas)} h/a
              </p>
            </div>
          </div>
          <span className="text-lg font-semibold text-ink">{formatNumber(item.total_registros, 0)}</span>
        </Link>
      ))}
    </div>
  );
}

function TopColaboradoresList({
  data,
  metric,
  filters,
}: {
  data: ColaboradorMetricas[];
  metric: RankingMetric;
  filters: FiltrosFalta;
}) {
  const max = Math.max(...data.map((item) => Number(item[metric])), 1);

  if (!data.length) {
    return <div className="rounded-lg border border-dashed border-line p-6 text-sm text-slate-600">Sem dados para o ranking.</div>;
  }

  return (
    <div className="space-y-3">
      {data.map((item, index) => {
        const value = Number(item[metric]);
        return (
          <Link
            key={`${item.nome_colaborador}-${index}`}
            to={urlWithFilters("/faltas", { ...filters, nome_colaborador: item.nome_colaborador ?? undefined })}
            className="grid grid-cols-[2rem_1fr_auto] items-center gap-3 rounded-lg p-2 transition hover:bg-slate-50"
          >
            <span className="text-right text-xs font-semibold text-slate-500">{index + 1}</span>
            <div className="min-w-0">
              <div className="mb-1 flex items-center justify-between gap-3">
                <p className="truncate text-sm font-semibold text-ink" title={item.nome_colaborador ?? ""}>
                  {item.nome_colaborador ?? "-"}
                </p>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 ring-1 ring-slate-200/70">
                <div
                  className="h-2.5 rounded-full bg-royal transition-all duration-500"
                  style={{ width: `${Math.max((value / max) * 100, 5)}%` }}
                />
              </div>
            </div>
            <span className="whitespace-nowrap text-sm font-semibold text-royal">{formatNumber(value, metric === "total_registros" ? 0 : 1)}</span>
          </Link>
        );
      })}
    </div>
  );
}

function ActionLink({ to, title, description }: { to: string; title: string; description: string }) {
  return (
    <Link to={to} className="group rounded-lg border border-line bg-slate-50/70 p-4 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink">{title}</p>
          <p className="mt-1 text-sm leading-5 text-slate-600">{description}</p>
        </div>
        <span className="rounded-md bg-white p-2 text-slate-600 ring-1 ring-line transition group-hover:text-royal">
          <ArrowRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
