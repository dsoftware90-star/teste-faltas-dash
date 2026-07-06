import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ArrowLeft, Clock3 } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { DataQualityBadge } from "../components/DataQualityBadge";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { PageHeader } from "../components/PageHeader";
import { Panel } from "../components/Panel";
import { StatusBadge } from "../components/StatusBadge";
import { getFalta } from "../services/api";
import { formatBoolean, formatDate, formatDateTime, formatNumber } from "../utils/format";
import { categoriaJustificativaLabel, tipoQuantidadeLabel } from "../utils/labels";

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase text-slate-500">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-ink">{value || "-"}</dd>
    </div>
  );
}

export function FaltaDetailPage() {
  const params = useParams();
  const faltaQuery = useQuery({
    queryKey: ["falta", params.id_falta],
    queryFn: () => getFalta(params.id_falta ?? ""),
    enabled: Boolean(params.id_falta),
  });

  if (faltaQuery.isLoading) return <LoadingState label="Carregando detalhe da falta" />;
  if (faltaQuery.isError || !faltaQuery.data) return <ErrorState label="Falta não encontrada." />;

  const falta = faltaQuery.data;
  const alerts = [
    ["Motivo ausente", falta.tem_motivo_ausente],
    ["Justificativa ausente", falta.tem_justificativa_ausente],
    ["Data inválida", falta.tem_periodo_datas_invalido],
    ["Quantidade zero", falta.tem_quantidade_zero],
    ["Horista sem salário-hora", falta.tem_falta_horas_sem_salario_hora],
    ["Pendência de processamento", falta.tem_pendencia_processamento],
  ].filter(([, active]) => active);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Registro individual"
        title={`Detalhe da falta ${falta.id_falta}`}
        description="Auditoria individual do registro, preservando campos originais e derivados."
        actions={
          <Link to="/faltas" className="inline-flex items-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold text-ink hover:bg-slate-50">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Link>
        }
      />
      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <Panel title="Status e alertas">
          {falta.categoria_justificativa === "ATESTADO_MEDICO" && (
            <div className="mb-4 rounded-md bg-teal-50 p-3.5 text-sm text-ocean ring-1 ring-teal-100 flex items-start gap-2.5">
              <div className="font-semibold text-emerald-800">Abonada por Atestado:</div>
              <div className="text-emerald-700">Este dia foi justificado automaticamente e dispensado de validações manuais adicionais.</div>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <StatusBadge active={falta.aprovado} trueLabel="Aprovado" falseLabel="Não aprovado" intent="success" />
            <StatusBadge active={falta.processado} trueLabel="Processado" falseLabel="Não processado" intent="warning" />
            <DataQualityBadge cadastral={falta.tem_problema_cadastral} pending={falta.tem_pendencia_processamento} />
          </div>
          <div className="mt-4 space-y-2">
            {alerts.length ? (
              alerts.map(([label]) => (
                <div
                  key={String(label)}
                  className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold ${
                    label === "Pendência de processamento" ? "bg-amber-50 text-amber" : "bg-rose-50 text-rose"
                  }`}
                >
                  {label === "Pendência de processamento" ? <Clock3 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                  {label}
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-600">Nenhum alerta ativo.</p>
            )}
          </div>
        </Panel>
        <Panel title="Dados do colaborador">
          <dl className="grid gap-4 md:grid-cols-2">
            <Field label="Nome" value={falta.nome_colaborador} />
            <Field label="Matrícula" value={falta.matricula_colaborador} />
            <Field label="ID do colaborador" value={falta.id_colaborador} />
            <Field label="Empresa" value={falta.nome_empresa} />
          </dl>
        </Panel>
      </div>
      <Panel title="Dados da falta">
        <dl className="grid gap-4 md:grid-cols-3 xl:grid-cols-4">
          <Field label="Data inicial" value={formatDateTime(falta.inicio_falta)} />
          <Field label="Data final" value={formatDateTime(falta.fim_falta)} />
          <Field label="Data da falta" value={formatDate(falta.data_falta)} />
          <Field label="Tipo de quantidade" value={tipoQuantidadeLabel(falta.tipo_quantidade)} />
          <Field label="Quantidade bruta" value={formatNumber(falta.quantidade_bruta)} />
          <Field label="Ocorrência/dia" value={formatNumber(falta.quantidade_ocorrencia_falta)} />
          <Field label="Horas/aula" value={formatNumber(falta.quantidade_horas_falta)} />
          <Field label="Hora inicial" value={falta.hora_inicio} />
          <Field label="Hora final" value={falta.hora_fim} />
        </dl>
      </Panel>
      <Panel title="Justificativa">
        <dl className="grid gap-4 md:grid-cols-2">
          <Field label="Texto completo" value={falta.texto_justificativa} />
          <Field label="Categoria" value={categoriaJustificativaLabel(falta.categoria_justificativa)} />
          <Field label="Código do motivo" value={falta.codigo_motivo ?? "Ausente"} />
          <Field label="Justificativa inicial" value={falta.justificativa_inicial} />
          <Field label="Justificativa complementar" value={falta.justificativa_complementar} />
        </dl>
      </Panel>
      <Panel title="Auditoria técnica">
        <dl className="grid gap-4 md:grid-cols-3 xl:grid-cols-4">
          <Field label="Status documento" value={falta.status_documento} />
          <Field label="Enviado para aprovação" value={formatBoolean(falta.enviado_para_aprovacao)} />
          <Field label="Verificado por coordenação" value={formatBoolean(falta.verificado_por_coordenacao)} />
          <Field label="Criado em" value={formatDateTime(falta.criado_em)} />
          <Field label="Criado por" value={falta.criado_por} />
          <Field label="Atualizado em" value={formatDateTime(falta.atualizado_em)} />
          <Field label="Atualizado por" value={falta.atualizado_por} />
          <Field label="UUID" value={falta.uuid_falta} />
        </dl>
      </Panel>
    </div>
  );
}
