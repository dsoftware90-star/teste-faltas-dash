import csv
from datetime import date, datetime
from functools import lru_cache
from pathlib import Path

from .models import Falta


DATA_PATH = Path(__file__).resolve().parents[1] / "data" / "faltas_mock.csv"

CADASTRAL_FLAGS = (
    "tem_periodo_datas_invalido",
    "tem_motivo_ausente",
    "tem_justificativa_ausente",
    "tem_colaborador_ausente",
    "tem_matricula_ausente",
    "tem_quantidade_zero",
    "tem_falta_horas_sem_salario_hora",
)


def _clean(value: str | None) -> str | None:
    if value is None:
        return None
    value = value.strip()
    return value or None


def _parse_int(value: str | None) -> int | None:
    value = _clean(value)
    if value is None:
        return None
    return int(float(value))


def _parse_float(value: str | None) -> float:
    value = _clean(value)
    if value is None:
        return 0.0
    return float(value)


def _parse_bool(value: str | None) -> bool:
    return str(value).strip().lower() == "true"


def _parse_datetime(value: str | None) -> datetime | None:
    value = _clean(value)
    if value is None:
        return None
    for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%d"):
        try:
            return datetime.strptime(value, fmt)
        except ValueError:
            continue
    return None


def _parse_date(value: str | None) -> date | None:
    parsed = _parse_datetime(value)
    return parsed.date() if parsed else None


def _parse_row(row: dict[str, str]) -> Falta:
    flags = {flag: _parse_bool(row.get(flag)) for flag in CADASTRAL_FLAGS}
    tem_problema_cadastral = any(flags.values())
    tem_pendencia_processamento = _parse_bool(row.get("tem_falta_aprovada_nao_processada"))

    return Falta(
        id_falta=_parse_int(row.get("id_falta")) or 0,
        nome_empresa=_clean(row.get("nome_empresa")),
        id_colaborador=_parse_int(row.get("id_colaborador")),
        id_parceiro_negocio=_parse_int(row.get("id_parceiro_negocio")),
        matricula_colaborador=_clean(row.get("matricula_colaborador")),
        nome_colaborador=_clean(row.get("nome_colaborador")),
        inicio_falta=_parse_datetime(row.get("inicio_falta")),
        fim_falta=_parse_datetime(row.get("fim_falta")),
        quantidade_bruta=_parse_float(row.get("quantidade_bruta")),
        e_falta_horas=_parse_bool(row.get("e_falta_horas")),
        id_salario_hora=_parse_int(row.get("id_salario_hora")),
        texto_justificativa=_clean(row.get("texto_justificativa")),
        codigo_motivo=_clean(row.get("codigo_motivo")),
        codigo_motivo_complementar=_clean(row.get("codigo_motivo_complementar")),
        justificativa_inicial=_clean(row.get("justificativa_inicial")),
        justificativa_complementar=_clean(row.get("justificativa_complementar")),
        status_documento=_clean(row.get("status_documento")),
        aprovado=_parse_bool(row.get("aprovado")),
        enviado_para_aprovacao=_parse_bool(row.get("enviado_para_aprovacao")),
        verificado_por_coordenacao=_parse_bool(row.get("verificado_por_coordenacao")),
        processado=_parse_bool(row.get("processado")),
        id_periodo=_parse_int(row.get("id_periodo")),
        id_tipo_documento=_parse_int(row.get("id_tipo_documento")),
        criado_em=_parse_datetime(row.get("criado_em")),
        criado_por=_parse_int(row.get("criado_por")),
        atualizado_em=_parse_datetime(row.get("atualizado_em")),
        atualizado_por=_parse_int(row.get("atualizado_por")),
        uuid_falta=_clean(row.get("uuid_falta")),
        data_falta=_parse_date(row.get("data_falta")),
        ano_falta=_parse_int(row.get("ano_falta")),
        mes_falta=_parse_int(row.get("mes_falta")),
        mes_falta_rotulo=_clean(row.get("mes_falta_rotulo")),
        dia_semana_falta=_parse_int(row.get("dia_semana_falta")),
        hora_inicio=_clean(row.get("hora_inicio")),
        hora_fim=_clean(row.get("hora_fim")),
        tipo_quantidade=_clean(row.get("tipo_quantidade")) or "OCORRENCIA_OU_DIA",
        quantidade_ocorrencia_falta=_parse_float(row.get("quantidade_ocorrencia_falta")),
        quantidade_horas_falta=_parse_float(row.get("quantidade_horas_falta")),
        tem_periodo_datas_invalido=flags["tem_periodo_datas_invalido"],
        tem_motivo_ausente=flags["tem_motivo_ausente"],
        tem_justificativa_ausente=flags["tem_justificativa_ausente"],
        tem_colaborador_ausente=flags["tem_colaborador_ausente"],
        tem_matricula_ausente=flags["tem_matricula_ausente"],
        tem_quantidade_zero=flags["tem_quantidade_zero"],
        tem_falta_aprovada_nao_processada=tem_pendencia_processamento,
        tem_falta_horas_sem_salario_hora=flags["tem_falta_horas_sem_salario_hora"],
        tem_qualquer_problema_dados=_parse_bool(row.get("tem_qualquer_problema_dados")),
        categoria_justificativa=_clean(row.get("categoria_justificativa")),
        tem_problema_cadastral=tem_problema_cadastral,
        tem_pendencia_processamento=tem_pendencia_processamento,
    )


@lru_cache
def load_faltas() -> tuple[Falta, ...]:
    with DATA_PATH.open(newline="", encoding="utf-8") as csv_file:
        return tuple(_parse_row(row) for row in csv.DictReader(csv_file))
