from datetime import date
from typing import Annotated

from fastapi import Query

from app.models import TipoQuantidade
from app.services.filter_service import FaltaFilters


def get_filters(
    data_inicio: date | None = None,
    data_fim: date | None = None,
    nome_empresa: str | None = None,
    nome_colaborador: str | None = None,
    matricula_colaborador: str | None = None,
    tipo_quantidade: TipoQuantidade | None = None,
    categoria_justificativa: str | None = None,
    aprovado: bool | None = None,
    processado: bool | None = None,
    tem_problema_cadastral: bool | None = None,
    tem_pendencia_processamento: bool | None = None,
) -> FaltaFilters:
    return FaltaFilters(
        data_inicio=data_inicio,
        data_fim=data_fim,
        nome_empresa=nome_empresa,
        nome_colaborador=nome_colaborador,
        matricula_colaborador=matricula_colaborador,
        tipo_quantidade=tipo_quantidade,
        categoria_justificativa=categoria_justificativa,
        aprovado=aprovado,
        processado=processado,
        tem_problema_cadastral=tem_problema_cadastral,
        tem_pendencia_processamento=tem_pendencia_processamento,
    )


FiltersDependency = Annotated[FaltaFilters, Query()]
