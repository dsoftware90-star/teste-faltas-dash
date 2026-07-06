from dataclasses import dataclass
from datetime import date

from app.models import Falta, TipoQuantidade


@dataclass(frozen=True)
class FaltaFilters:
    data_inicio: date | None = None
    data_fim: date | None = None
    nome_empresa: str | None = None
    nome_colaborador: str | None = None
    matricula_colaborador: str | None = None
    tipo_quantidade: TipoQuantidade | None = None
    categoria_justificativa: str | None = None
    aprovado: bool | None = None
    processado: bool | None = None
    tem_problema_cadastral: bool | None = None
    tem_pendencia_processamento: bool | None = None


def _contains(value: str | None, query: str | None) -> bool:
    if not query:
        return True
    return query.casefold() in (value or "").casefold()


def apply_filters(records: list[Falta] | tuple[Falta, ...], filters: FaltaFilters) -> list[Falta]:
    filtered: list[Falta] = []

    for item in records:
        if filters.data_inicio and (not item.data_falta or item.data_falta < filters.data_inicio):
            continue
        if filters.data_fim and (not item.data_falta or item.data_falta > filters.data_fim):
            continue
        if not _contains(item.nome_empresa, filters.nome_empresa):
            continue
        if not _contains(item.nome_colaborador, filters.nome_colaborador):
            continue
        if filters.matricula_colaborador and item.matricula_colaborador != filters.matricula_colaborador:
            continue
        if filters.tipo_quantidade and item.tipo_quantidade != filters.tipo_quantidade:
            continue
        if filters.categoria_justificativa and item.categoria_justificativa != filters.categoria_justificativa:
            continue
        if filters.aprovado is not None and item.aprovado is not filters.aprovado:
            continue
        if filters.processado is not None and item.processado is not filters.processado:
            continue
        if (
            filters.tem_problema_cadastral is not None
            and item.tem_problema_cadastral is not filters.tem_problema_cadastral
        ):
            continue
        if (
            filters.tem_pendencia_processamento is not None
            and item.tem_pendencia_processamento is not filters.tem_pendencia_processamento
        ):
            continue
        filtered.append(item)

    return filtered


def sort_faltas(records: list[Falta]) -> list[Falta]:
    return sorted(
        records,
        key=lambda item: (
            item.data_falta is not None,
            item.data_falta,
            item.inicio_falta or "",
            item.id_falta,
        ),
        reverse=True,
    )
