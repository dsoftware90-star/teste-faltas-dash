export type TipoQuantidade = "OCORRENCIA_OU_DIA" | "HORISTA_OU_AULA";

export type Falta = {
  id_falta: number;
  nome_empresa: string | null;
  id_colaborador: number | null;
  id_parceiro_negocio: number | null;
  matricula_colaborador: string | null;
  nome_colaborador: string | null;
  inicio_falta: string | null;
  fim_falta: string | null;
  quantidade_bruta: number;
  e_falta_horas: boolean;
  id_salario_hora: number | null;
  texto_justificativa: string | null;
  codigo_motivo: string | null;
  codigo_motivo_complementar: string | null;
  justificativa_inicial: string | null;
  justificativa_complementar: string | null;
  status_documento: string | null;
  aprovado: boolean;
  enviado_para_aprovacao: boolean;
  verificado_por_coordenacao: boolean;
  processado: boolean;
  id_periodo: number | null;
  id_tipo_documento: number | null;
  criado_em: string | null;
  criado_por: number | null;
  atualizado_em: string | null;
  atualizado_por: number | null;
  uuid_falta: string | null;
  data_falta: string | null;
  ano_falta: number | null;
  mes_falta: number | null;
  mes_falta_rotulo: string | null;
  dia_semana_falta: number | null;
  hora_inicio: string | null;
  hora_fim: string | null;
  tipo_quantidade: TipoQuantidade;
  quantidade_ocorrencia_falta: number;
  quantidade_horas_falta: number;
  tem_periodo_datas_invalido: boolean;
  tem_motivo_ausente: boolean;
  tem_justificativa_ausente: boolean;
  tem_colaborador_ausente: boolean;
  tem_matricula_ausente: boolean;
  tem_quantidade_zero: boolean;
  tem_falta_aprovada_nao_processada: boolean;
  tem_falta_horas_sem_salario_hora: boolean;
  tem_qualquer_problema_dados: boolean;
  categoria_justificativa: string | null;
  tem_problema_cadastral: boolean;
  tem_pendencia_processamento: boolean;
};

export type FaltasResponse = {
  total: number;
  items: Falta[];
};

export type ResumoMetricas = {
  total_registros: number;
  total_colaboradores: number;
  total_ocorrencias_dias: number;
  total_horas_aulas: number;
  total_aprovadas: number;
  total_processadas: number;
  total_aprovadas_nao_processadas: number;
  total_problemas_cadastrais: number;
  total_motivo_ausente: number;
  total_datas_invalidas: number;
};

export type LinhaTempoItem = {
  periodo: string;
  total_registros: number;
  total_ocorrencias_dias: number;
  total_horas_aulas: number;
};

export type ColaboradorMetricas = {
  id_colaborador: number | null;
  nome_colaborador: string | null;
  matricula_colaborador: string | null;
  total_registros: number;
  total_ocorrencias_dias: number;
  total_horas_aulas: number;
  total_pendencias_processamento: number;
  total_problemas_cadastrais: number;
  categoria_mais_comum: string | null;
};

export type CategoriaMetricas = {
  categoria: string;
  total_registros: number;
};

export type DiaSemanaMetricas = {
  dia_semana: number;
  dia_semana_rotulo: string;
  total_registros: number;
  total_ocorrencias_dias: number;
  total_horas_aulas: number;
};

export type QualidadeMetricas = {
  tem_periodo_datas_invalido: number;
  tem_motivo_ausente: number;
  tem_justificativa_ausente: number;
  tem_colaborador_ausente: number;
  tem_matricula_ausente: number;
  tem_quantidade_zero: number;
  tem_falta_horas_sem_salario_hora: number;
  tem_problema_cadastral: number;
  tem_pendencia_processamento: number;
};

export type FiltrosFalta = {
  data_inicio?: string;
  data_fim?: string;
  nome_empresa?: string;
  nome_colaborador?: string;
  matricula_colaborador?: string;
  tipo_quantidade?: TipoQuantidade;
  categoria_justificativa?: string;
  aprovado?: boolean;
  processado?: boolean;
  tem_problema_cadastral?: boolean;
  tem_pendencia_processamento?: boolean;
};
