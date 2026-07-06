import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Clock3 } from "lucide-react";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { ErrorState } from "../components/ErrorState";
import { FaltasTable } from "../components/FaltasTable";
import { FiltersBar } from "../components/FiltersBar";
import { InsightBanner } from "../components/InsightBanner";
import { LoadingState } from "../components/LoadingState";
import { PageHeader } from "../components/PageHeader";
import { Panel } from "../components/Panel";
import { getQualidade, listFaltas } from "../services/api";
import type { Falta, QualidadeMetricas } from "../types/falta";
import { formatNumber } from "../utils/format";
import { filtersFromSearchParams } from "../utils/filters";

type CadastralFlag =
  | "tem_periodo_datas_invalido"
  | "tem_motivo_ausente"
  | "tem_justificativa_ausente"
  | "tem_colaborador_ausente"
  | "tem_matricula_ausente"
  | "tem_quantidade_zero"
  | "tem_falta_horas_sem_salario_hora";

const CADASTRAL_FLAGS: Array<{ key: CadastralFlag; label: string }> = [
  { key: "tem_periodo_datas_invalido", label: "Data inválida" },
  { key: "tem_motivo_ausente", label: "Motivo ausente" },
  { key: "tem_justificativa_ausente", label: "Justificativa ausente" },
  { key: "tem_colaborador_ausente", label: "Colaborador ausente" },
  { key: "tem_matricula_ausente", label: "Matrícula ausente" },
  { key: "tem_quantidade_zero", label: "Quantidade zero" },
  { key: "tem_falta_horas_sem_salario_hora", label: "Horista sem salário-hora" },
];

export function AuditoriaPage() {
  const [searchParams] = useSearchParams();
  const filters = filtersFromSearchParams(searchParams);
  const [selectedFlag, setSelectedFlag] = useState<CadastralFlag | "todos">("todos");

  const qualidadeQuery = useQuery({
    queryKey: ["qualidade", searchParams.toString()],
    queryFn: () => getQualidade(filters),
  });
  const faltasQuery = useQuery({
    queryKey: ["faltas-auditoria", searchParams.toString()],
    queryFn: () => listFaltas(filters),
  });

  const cadastralRows = useMemo(() => {
    const items = faltasQuery.data?.items ?? [];
    if (selectedFlag === "todos") {
      return items.filter((item) => item.tem_problema_cadastral);
    }
    return items.filter((item) => item[selectedFlag]);
  }, [faltasQuery.data?.items, selectedFlag]);

  const processingRows = useMemo(
    () => (faltasQuery.data?.items ?? []).filter((item) => item.tem_pendencia_processamento),
    [faltasQuery.data?.items],
  );
  const activeFlags = qualidadeQuery.data
    ? CADASTRAL_FLAGS.filter((flag) => qualidadeQuery.data[flag.key] > 0)
    : [];
  const okFlags = qualidadeQuery.data
    ? CADASTRAL_FLAGS.filter((flag) => qualidadeQuery.data[flag.key] === 0)
    : [];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Qualidade e operação"
        title="Auditoria"
        description="Separação explícita entre problemas cadastrais e pendências operacionais para evitar leitura equivocada dos dados."
      />
      <FiltersBar />
      {qualidadeQuery.isLoading || faltasQuery.isLoading ? <LoadingState label="Carregando auditoria" /> : null}
      {qualidadeQuery.isError || faltasQuery.isError ? <ErrorState label="Não foi possível carregar a auditoria." /> : null}
      {qualidadeQuery.data && faltasQuery.data ? (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <InsightBanner
              title="Problemas cadastrais"
              value={formatNumber(qualidadeQuery.data.tem_problema_cadastral, 0)}
              description="Erros, ausências ou inconsistências que exigem correção de cadastro ou preenchimento."
              icon={AlertTriangle}
              intent="danger"
            />
            <InsightBanner
              title="Pendências operacionais"
              value={formatNumber(qualidadeQuery.data.tem_pendencia_processamento, 0)}
              description="Faltas aprovadas que ainda não foram processadas. Não entram como erro cadastral."
              icon={Clock3}
              intent="warning"
            />
          </div>
          <Panel
            title="Trilha cadastral"
            description="Clique em um alerta ativo para ver apenas os registros relacionados ao problema."
            actions={
              okFlags.length ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-ocean ring-1 ring-teal-100">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {okFlags.length} checagens sem ocorrência
                </span>
              ) : null
            }
          >
            <div className="mb-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedFlag("todos")}
                className={`rounded-md border px-3 py-2 text-sm font-semibold ${
                  selectedFlag === "todos" ? "border-ink bg-ink text-white" : "border-line text-slate-700 hover:bg-slate-50"
                }`}
              >
                Todos ({formatNumber(qualidadeQuery.data.tem_problema_cadastral, 0)})
              </button>
              {activeFlags.map((flag) => (
                <button
                  type="button"
                  key={flag.key}
                  onClick={() => setSelectedFlag(flag.key)}
                  className={`rounded-md border px-3 py-2 text-sm font-semibold ${
                    selectedFlag === flag.key ? "border-rose bg-rose text-white" : "border-line text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {flag.label} ({formatNumber(qualidadeQuery.data[flag.key], 0)})
                </button>
              ))}
            </div>
            <FaltasTable data={cadastralRows} compact />
          </Panel>
          <Panel
            title="Trilha operacional"
            description="Aprovadas e não processadas. Este bloco mostra pendência de fluxo, não inconsistência cadastral."
          >
            <FaltasTable data={processingRows} compact />
          </Panel>
        </>
      ) : null}
    </div>
  );
}
