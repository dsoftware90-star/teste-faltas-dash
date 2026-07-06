import type { FiltrosFalta, TipoQuantidade } from "../types/falta";

const categoriaLabels: Record<string, string> = {
  ATESTADO_MEDICO: "Atestado médico",
  NAO_DESCONTAR: "Não descontar",
  RELACIONADO_SAUDE: "Relacionado à saúde",
  OUTRO: "Outros",
  VAZIO: "Sem categoria",
  SEM_CATEGORIA: "Sem categoria",
};

const tipoLabels: Record<TipoQuantidade, string> = {
  OCORRENCIA_OU_DIA: "Ocorrência/dia",
  HORISTA_OU_AULA: "Horas/aulas",
};

export function tipoQuantidadeLabel(value: TipoQuantidade | string | null | undefined) {
  if (!value) return "-";
  return tipoLabels[value as TipoQuantidade] ?? value;
}

export function categoriaJustificativaLabel(value: string | null | undefined) {
  if (!value) return "Sem categoria";
  return categoriaLabels[value] ?? value.replace(/_/g, " ").toLowerCase();
}

export function booleanLabel(value: boolean | undefined, trueLabel = "Sim", falseLabel = "Não") {
  if (value === undefined) return "Todos";
  return value ? trueLabel : falseLabel;
}

export function filterChipLabel(key: keyof FiltrosFalta, value: unknown) {
  const text = String(value);
  const labels: Record<keyof FiltrosFalta, string> = {
    data_inicio: "Início",
    data_fim: "Fim",
    nome_empresa: "Empresa",
    nome_colaborador: "Colaborador",
    matricula_colaborador: "Matrícula",
    tipo_quantidade: "Tipo",
    categoria_justificativa: "Categoria",
    aprovado: "Aprovado",
    processado: "Processado",
    tem_problema_cadastral: "Problema cadastral",
    tem_pendencia_processamento: "Pendência operacional",
  };

  if (key === "tipo_quantidade") return `${labels[key]}: ${tipoQuantidadeLabel(text)}`;
  if (key === "categoria_justificativa") return `${labels[key]}: ${categoriaJustificativaLabel(text)}`;
  if (key === "aprovado" || key === "processado" || key === "tem_problema_cadastral" || key === "tem_pendencia_processamento") {
    return `${labels[key]}: ${text === "true" ? "Sim" : "Não"}`;
  }
  return `${labels[key]}: ${text}`;
}
