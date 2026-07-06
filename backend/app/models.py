from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict


TipoQuantidade = Literal["OCORRENCIA_OU_DIA", "HORISTA_OU_AULA"]
Granularidade = Literal["dia", "mes"]


class Falta(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_falta: int
    nome_empresa: str | None = None
    id_colaborador: int | None = None
    id_parceiro_negocio: int | None = None
    matricula_colaborador: str | None = None
    nome_colaborador: str | None = None
    inicio_falta: datetime | None = None
    fim_falta: datetime | None = None
    quantidade_bruta: float = 0
    e_falta_horas: bool = False
    id_salario_hora: int | None = None
    texto_justificativa: str | None = None
    codigo_motivo: str | None = None
    codigo_motivo_complementar: str | None = None
    justificativa_inicial: str | None = None
    justificativa_complementar: str | None = None
    status_documento: str | None = None
    aprovado: bool = False
    enviado_para_aprovacao: bool = False
    verificado_por_coordenacao: bool = False
    processado: bool = False
    id_periodo: int | None = None
    id_tipo_documento: int | None = None
    criado_em: datetime | None = None
    criado_por: int | None = None
    atualizado_em: datetime | None = None
    atualizado_por: int | None = None
    uuid_falta: str | None = None
    data_falta: date | None = None
    ano_falta: int | None = None
    mes_falta: int | None = None
    mes_falta_rotulo: str | None = None
    dia_semana_falta: int | None = None
    hora_inicio: str | None = None
    hora_fim: str | None = None
    tipo_quantidade: TipoQuantidade
    quantidade_ocorrencia_falta: float = 0
    quantidade_horas_falta: float = 0
    tem_periodo_datas_invalido: bool = False
    tem_motivo_ausente: bool = False
    tem_justificativa_ausente: bool = False
    tem_colaborador_ausente: bool = False
    tem_matricula_ausente: bool = False
    tem_quantidade_zero: bool = False
    tem_falta_aprovada_nao_processada: bool = False
    tem_falta_horas_sem_salario_hora: bool = False
    tem_qualquer_problema_dados: bool = False
    categoria_justificativa: str | None = None
    tem_problema_cadastral: bool = False
    tem_pendencia_processamento: bool = False


class FaltasResponse(BaseModel):
    total: int
    items: list[Falta]


class ResumoMetricas(BaseModel):
    total_registros: int
    total_colaboradores: int
    total_ocorrencias_dias: float
    total_horas_aulas: float
    total_aprovadas: int
    total_processadas: int
    total_aprovadas_nao_processadas: int
    total_problemas_cadastrais: int
    total_motivo_ausente: int
    total_datas_invalidas: int


class LinhaTempoItem(BaseModel):
    periodo: str
    total_registros: int
    total_ocorrencias_dias: float
    total_horas_aulas: float


class ColaboradorMetricas(BaseModel):
    id_colaborador: int | None
    nome_colaborador: str | None
    matricula_colaborador: str | None
    total_registros: int
    total_ocorrencias_dias: float
    total_horas_aulas: float
    total_pendencias_processamento: int
    total_problemas_cadastrais: int
    categoria_mais_comum: str | None


class CategoriaMetricas(BaseModel):
    categoria: str
    total_registros: int


class DiaSemanaMetricas(BaseModel):
    dia_semana: int
    dia_semana_rotulo: str
    total_registros: int
    total_ocorrencias_dias: float
    total_horas_aulas: float


class QualidadeMetricas(BaseModel):
    tem_periodo_datas_invalido: int
    tem_motivo_ausente: int
    tem_justificativa_ausente: int
    tem_colaborador_ausente: int
    tem_matricula_ausente: int
    tem_quantidade_zero: int
    tem_falta_horas_sem_salario_hora: int
    tem_problema_cadastral: int
    tem_pendencia_processamento: int
