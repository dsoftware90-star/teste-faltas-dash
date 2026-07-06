from collections import Counter, defaultdict

from app.models import (
    CategoriaMetricas,
    ColaboradorMetricas,
    DiaSemanaMetricas,
    LinhaTempoItem,
    QualidadeMetricas,
    ResumoMetricas,
)
from app.models import Falta


DIAS_ROTULOS = {
    1: "Segunda",
    2: "Terça",
    3: "Quarta",
    4: "Quinta",
    5: "Sexta",
    6: "Sábado",
    7: "Domingo"
}


def _round_quantity(value: float) -> float:
    return round(float(value), 4)


def build_resumo(records: list[Falta]) -> ResumoMetricas:
    colaboradores = {item.id_colaborador for item in records if item.id_colaborador is not None}
    return ResumoMetricas(
        total_registros=len(records),
        total_colaboradores=len(colaboradores),
        total_ocorrencias_dias=_round_quantity(sum(item.quantidade_ocorrencia_falta for item in records)),
        total_horas_aulas=_round_quantity(sum(item.quantidade_horas_falta for item in records)),
        total_aprovadas=sum(1 for item in records if item.aprovado),
        total_processadas=sum(1 for item in records if item.processado),
        total_aprovadas_nao_processadas=sum(1 for item in records if item.tem_pendencia_processamento),
        total_problemas_cadastrais=sum(1 for item in records if item.tem_problema_cadastral),
        total_motivo_ausente=sum(1 for item in records if item.tem_motivo_ausente),
        total_datas_invalidas=sum(1 for item in records if item.tem_periodo_datas_invalido),
    )


def build_linha_tempo(records: list[Falta], granularidade: str) -> list[LinhaTempoItem]:
    groups: dict[str, dict[str, float | int]] = defaultdict(
        lambda: {"total_registros": 0, "total_ocorrencias_dias": 0.0, "total_horas_aulas": 0.0}
    )

    for item in records:
        if granularidade == "mes":
            periodo = item.mes_falta_rotulo
        else:
            periodo = item.data_falta.isoformat() if item.data_falta else None
        if not periodo:
            continue
        groups[periodo]["total_registros"] += 1
        groups[periodo]["total_ocorrencias_dias"] += item.quantidade_ocorrencia_falta
        groups[periodo]["total_horas_aulas"] += item.quantidade_horas_falta

    return [
        LinhaTempoItem(
            periodo=periodo,
            total_registros=int(values["total_registros"]),
            total_ocorrencias_dias=_round_quantity(float(values["total_ocorrencias_dias"])),
            total_horas_aulas=_round_quantity(float(values["total_horas_aulas"])),
        )
        for periodo, values in sorted(groups.items())
    ]


def build_colaboradores(records: list[Falta]) -> list[ColaboradorMetricas]:
    grouped: dict[tuple[int | None, str | None, str | None], dict[str, object]] = {}

    for item in records:
        key = (item.id_colaborador, item.nome_colaborador, item.matricula_colaborador)
        current = grouped.setdefault(
            key,
            {
                "total_registros": 0,
                "total_ocorrencias_dias": 0.0,
                "total_horas_aulas": 0.0,
                "total_pendencias_processamento": 0,
                "total_problemas_cadastrais": 0,
                "categorias": Counter(),
            },
        )
        current["total_registros"] = int(current["total_registros"]) + 1
        current["total_ocorrencias_dias"] = float(current["total_ocorrencias_dias"]) + item.quantidade_ocorrencia_falta
        current["total_horas_aulas"] = float(current["total_horas_aulas"]) + item.quantidade_horas_falta
        current["total_pendencias_processamento"] = int(current["total_pendencias_processamento"]) + int(
            item.tem_pendencia_processamento
        )
        current["total_problemas_cadastrais"] = int(current["total_problemas_cadastrais"]) + int(
            item.tem_problema_cadastral
        )
        if item.categoria_justificativa:
            categorias = current["categorias"]
            assert isinstance(categorias, Counter)
            categorias[item.categoria_justificativa] += 1

    ranking = []
    for (id_colaborador, nome_colaborador, matricula_colaborador), values in grouped.items():
        categorias = values["categorias"]
        assert isinstance(categorias, Counter)
        categoria_mais_comum = categorias.most_common(1)[0][0] if categorias else None
        ranking.append(
            ColaboradorMetricas(
                id_colaborador=id_colaborador,
                nome_colaborador=nome_colaborador,
                matricula_colaborador=matricula_colaborador,
                total_registros=int(values["total_registros"]),
                total_ocorrencias_dias=_round_quantity(float(values["total_ocorrencias_dias"])),
                total_horas_aulas=_round_quantity(float(values["total_horas_aulas"])),
                total_pendencias_processamento=int(values["total_pendencias_processamento"]),
                total_problemas_cadastrais=int(values["total_problemas_cadastrais"]),
                categoria_mais_comum=categoria_mais_comum,
            )
        )

    return sorted(
        ranking,
        key=lambda item: (
            item.total_registros,
            item.total_horas_aulas,
            item.total_ocorrencias_dias,
            item.nome_colaborador or "",
        ),
        reverse=True,
    )


def build_categorias(records: list[Falta]) -> list[CategoriaMetricas]:
    counts = Counter(item.categoria_justificativa or "SEM_CATEGORIA" for item in records)
    return [
        CategoriaMetricas(categoria=categoria, total_registros=total)
        for categoria, total in sorted(counts.items(), key=lambda item: (-item[1], item[0]))
    ]


def build_qualidade(records: list[Falta]) -> QualidadeMetricas:
    return QualidadeMetricas(
        tem_periodo_datas_invalido=sum(1 for item in records if item.tem_periodo_datas_invalido),
        tem_motivo_ausente=sum(1 for item in records if item.tem_motivo_ausente),
        tem_justificativa_ausente=sum(1 for item in records if item.tem_justificativa_ausente),
        tem_colaborador_ausente=sum(1 for item in records if item.tem_colaborador_ausente),
        tem_matricula_ausente=sum(1 for item in records if item.tem_matricula_ausente),
        tem_quantidade_zero=sum(1 for item in records if item.tem_quantidade_zero),
        tem_falta_horas_sem_salario_hora=sum(1 for item in records if item.tem_falta_horas_sem_salario_hora),
        tem_problema_cadastral=sum(1 for item in records if item.tem_problema_cadastral),
        tem_pendencia_processamento=sum(1 for item in records if item.tem_pendencia_processamento),
    )


def build_dia_semana(records: list[Falta]) -> list[DiaSemanaMetricas]:
    groups = {
        d: {"total_registros": 0, "total_ocorrencias_dias": 0.0, "total_horas_aulas": 0.0}
        for d in range(1, 8)
    }
    
    for item in records:
        d = item.dia_semana_falta
        if d is not None and 1 <= d <= 7:
            groups[d]["total_registros"] += 1
            groups[d]["total_ocorrencias_dias"] += item.quantidade_ocorrencia_falta
            groups[d]["total_horas_aulas"] += item.quantidade_horas_falta

    return [
        DiaSemanaMetricas(
            dia_semana=d,
            dia_semana_rotulo=DIAS_ROTULOS[d],
            total_registros=int(values["total_registros"]),
            total_ocorrencias_dias=_round_quantity(float(values["total_ocorrencias_dias"])),
            total_horas_aulas=_round_quantity(float(values["total_horas_aulas"])),
        )
        for d, values in sorted(groups.items())
    ]
