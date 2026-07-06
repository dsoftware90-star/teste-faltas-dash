#!/usr/bin/env python3
# -*- coding: utf-8 -*-

"""
Script de Transformação e Limpeza de Faltas (lcr_lack)
Autor: Antigravity AI
Descrição: Este script lê o CSV bruto do iDempiere, remove duplicatas,
           padroniza colunas para português, calcula campos derivados,
           cria flags de qualidade e categoriza justificativas.
           Gera como saída: clean_absences.csv, validation_report.json e validation_report.md.
"""

import os
import csv
import json
from datetime import datetime
from collections import Counter, defaultdict

# Caminhos dos arquivos
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
INPUT_CSV = os.path.join(BASE_DIR, 'csv_faltas', 'data-1783088599080.csv')
OUTPUT_CSV = os.path.join(BASE_DIR, 'clean_absences.csv')
OUTPUT_JSON_REPORT = os.path.join(BASE_DIR, 'validation_report.json')
OUTPUT_MD_REPORT = os.path.join(BASE_DIR, 'validation_report.md')

def clean_str(val):
    if val is None:
        return None
    val = val.strip()
    if val == 'NULL' or val == '':
        return None
    return val

def parse_int(val):
    cleaned = clean_str(val)
    if cleaned is None:
        return None
    try:
        # Trata IDs que venham com sufixo decimal como "2000220.0"
        if '.' in cleaned:
            return int(float(cleaned))
        return int(cleaned)
    except ValueError:
        return None

def parse_float(val):
    cleaned = clean_str(val)
    if cleaned is None:
        return None
    try:
        return float(cleaned)
    except ValueError:
        return None

def parse_bool(val):
    cleaned = clean_str(val)
    if cleaned is None:
        return None
    return cleaned.upper() == 'Y'

def parse_datetime(val):
    cleaned = clean_str(val)
    if cleaned is None:
        return None
    # Tenta vários formatos suportados
    for fmt in ("%Y-%m-%d %H:%M:%S.%f", "%Y-%m-%d %H:%M:%S", "%Y-%m-%d"):
        try:
            return datetime.strptime(cleaned, fmt)
        except ValueError:
            continue
    return None

def format_datetime(dt):
    if dt is None:
        return ""
    return dt.strftime("%Y-%m-%d %H:%M:%S")

def format_date(dt):
    if dt is None:
        return ""
    return dt.strftime("%Y-%m-%d")

def format_time(dt):
    if dt is None:
        return ""
    return dt.strftime("%H:%M:%S")

def classify_justification(just_text):
    cleaned = clean_str(just_text)
    if cleaned is None:
        return 'VAZIO'
    
    just_lower = cleaned.lower()
    
    # 1. Atestado Médico
    if 'atestado' in just_lower:
        return 'ATESTADO_MEDICO'
        
    # 2. Não descontar
    if 'não descontar' in just_lower or 'nao descontar' in just_lower:
        return 'NAO_DESCONTAR'
        
    # 3. Relacionado à Saúde (termos médicos adicionais)
    health_terms = [
        'doença', 'doenca', 'medico', 'médico', 'saude', 'saúde', 
        'clinica', 'clínica', 'hospital', 'exame', 'tratamento', 
        'consulta', 'cirurgia', 'odontologico', 'odontológico', 'odontologo'
    ]
    if any(term in just_lower for term in health_terms):
        return 'RELACIONADO_SAUDE'
        
    # 4. Outros
    return 'OUTRO'

def main():
    print(f"Iniciando processamento. Arquivo de entrada: {INPUT_CSV}")
    
    if not os.path.exists(INPUT_CSV):
        print(f"Erro: Arquivo bruto {INPUT_CSV} não foi encontrado!")
        return

    original_rows = 0
    records = []
    
    # Verificação de colunas duplicadas
    duplicate_cols_match = {
        'lcr_lack_id': True,
        'lcr_datelack': True,
        'processed': True
    }
    
    # Leitura do CSV bruto
    with open(INPUT_CSV, mode='r', encoding='utf-8', newline='') as infile:
        reader = csv.DictReader(infile)
        
        # Mapeamento do cabeçalho
        fieldnames = reader.fieldnames
        print(f"Colunas encontradas: {len(fieldnames)}")
        
        for row in reader:
            original_rows += 1
            
            # Verificar se as colunas duplicadas possuem os mesmos valores
            if 'lcr_lack_id-2' in row:
                if row['lcr_lack_id'] != row['lcr_lack_id-2']:
                    duplicate_cols_match['lcr_lack_id'] = False
            if 'lcr_datelack-2' in row:
                if row['lcr_datelack'] != row['lcr_datelack-2']:
                    duplicate_cols_match['lcr_datelack'] = False
            if 'processed-2' in row:
                if row['processed'] != row['processed-2']:
                    duplicate_cols_match['processed'] = False
                    
            # Parse de campos originais
            id_falta = parse_int(row.get('lcr_lack_id'))
            nome_empresa = clean_str(row.get('empresa'))
            id_colaborador = parse_int(row.get('hr_employee_id'))
            id_parceiro_negocio = parse_int(row.get('c_bpartner_id'))
            matricula_colaborador = clean_str(row.get('lcr_registry'))
            nome_colaborador = clean_str(row.get('name'))
            
            inicio_falta = parse_datetime(row.get('lcr_datelack'))
            fim_falta = parse_datetime(row.get('lcr_datelackend'))
            
            quantidade_bruta = parse_float(row.get('lcr_qtd'))
            e_falta_horas = parse_bool(row.get('lcr_hoursalary'))
            id_salario_hora = parse_int(row.get('lcr_hourlywage_id'))
            
            texto_justificativa = clean_str(row.get('lcr_justification'))
            codigo_motivo = clean_str(row.get('reasonpi'))
            codigo_motivo_complementar = clean_str(row.get('reasonpc'))
            justificativa_inicial = clean_str(row.get('justificationpi'))
            justificativa_complementar = clean_str(row.get('justificationpc'))
            
            status_documento = clean_str(row.get('docstatus'))
            aprovado = parse_bool(row.get('isapproved'))
            enviado_para_aprovacao = parse_bool(row.get('issubmitapproval'))
            verificado_por_coordenacao = parse_bool(row.get('ischeckcord'))
            processado = parse_bool(row.get('processed'))
            
            id_periodo = parse_int(row.get('c_period_id'))
            id_tipo_documento = parse_int(row.get('c_doctype_id'))
            
            criado_em = parse_datetime(row.get('created'))
            criado_por = parse_int(row.get('createdby'))
            atualizado_em = parse_datetime(row.get('updated'))
            atualizado_por = parse_int(row.get('updatedby'))
            uuid_falta = clean_str(row.get('lcr_lack_uu'))
            
            # --- CAMPOS DERIVADOS ---
            data_falta = format_date(inicio_falta) if inicio_falta else None
            ano_falta = inicio_falta.year if inicio_falta else None
            mes_falta = inicio_falta.month if inicio_falta else None
            mes_falta_rotulo = inicio_falta.strftime("%Y-%m") if inicio_falta else None
            dia_semana_falta = inicio_falta.isoweekday() if inicio_falta else None # 1=Segunda, 7=Domingo
            
            hora_inicio = format_time(inicio_falta) if inicio_falta else None
            hora_fim = format_time(fim_falta) if fim_falta else None
            
            # Garantir booleanos limpos (padrão False se nulo em flags de negócio)
            e_falta_horas_clean = True if e_falta_horas else False
            
            tipo_quantidade = 'HORISTA_OU_AULA' if e_falta_horas_clean else 'OCORRENCIA_OU_DIA'
            
            # Quantidades derivadas
            qtd_raw = quantidade_bruta if quantidade_bruta is not None else 0.0
            quantidade_ocorrencia_falta = qtd_raw if not e_falta_horas_clean else 0.0
            quantidade_horas_falta = qtd_raw if e_falta_horas_clean else 0.0
            
            # --- CATEGORIA DA JUSTIFICATIVA ---
            categoria_justificativa = classify_justification(texto_justificativa)
            
            # --- REGRA DE NEGÓCIO DE ATESTADO ---
            # Se for Atestado Médico, considera-se justificado automaticamente e aprovado
            aprovado_clean = aprovado
            if categoria_justificativa == 'ATESTADO_MEDICO':
                aprovado_clean = True
                tem_justificativa_ausente = False
            else:
                tem_justificativa_ausente = texto_justificativa is None

            # --- FLAGS DE QUALIDADE ---
            tem_periodo_datas_invalido = (fim_falta < inicio_falta) if (fim_falta and inicio_falta) else False
            tem_motivo_ausente = codigo_motivo is None
            tem_colaborador_ausente = (id_colaborador is None) or (nome_colaborador is None)
            tem_matricula_ausente = matricula_colaborador is None
            tem_quantidade_zero = (quantidade_bruta is None) or (quantidade_bruta <= 0)
            tem_falta_aprovada_nao_processada = (aprovado_clean is True) and (processado is False)
            tem_falta_horas_sem_salario_hora = (e_falta_horas_clean is True) and (id_salario_hora is None)
            
            tem_qualquer_problema_dados = any([
                tem_periodo_datas_invalido,
                tem_motivo_ausente,
                tem_justificativa_ausente,
                tem_colaborador_ausente,
                tem_matricula_ausente,
                tem_quantidade_zero,
                # tem_falta_aprovada_nao_processada, # Removido porque é status operacional, não inconsistência cadastral
                tem_falta_horas_sem_salario_hora
            ])
            
            # Dicionário do registro processado
            record = {
                'id_falta': id_falta,
                'nome_empresa': nome_empresa,
                'id_colaborador': id_colaborador,
                'id_parceiro_negocio': id_parceiro_negocio,
                'matricula_colaborador': matricula_colaborador,
                'nome_colaborador': nome_colaborador,
                'inicio_falta': format_datetime(inicio_falta),
                'fim_falta': format_datetime(fim_falta),
                'quantidade_bruta': quantidade_bruta,
                'e_falta_horas': e_falta_horas,
                'id_salario_hora': id_salario_hora,
                'texto_justificativa': texto_justificativa,
                'codigo_motivo': codigo_motivo,
                'codigo_motivo_complementar': codigo_motivo_complementar,
                'justificativa_inicial': justificativa_inicial,
                'justificativa_complementar': justificativa_complementar,
                'status_documento': status_documento,
                'aprovado': aprovado_clean,
                'enviado_para_aprovacao': enviado_para_aprovacao,
                'verificado_por_coordenacao': verificado_por_coordenacao,
                'processado': processado,
                'id_periodo': id_periodo,
                'id_tipo_documento': id_tipo_documento,
                'criado_em': format_datetime(criado_em),
                'criado_por': criado_por,
                'atualizado_em': format_datetime(atualizado_em),
                'atualizado_por': atualizado_por,
                'uuid_falta': uuid_falta,
                
                # Derivados
                'data_falta': data_falta,
                'ano_falta': ano_falta,
                'mes_falta': mes_falta,
                'mes_falta_rotulo': mes_falta_rotulo,
                'dia_semana_falta': dia_semana_falta,
                'hora_inicio': hora_inicio,
                'hora_fim': hora_fim,
                'tipo_quantidade': tipo_quantidade,
                'quantidade_ocorrencia_falta': quantidade_ocorrencia_falta,
                'quantidade_horas_falta': quantidade_horas_falta,
                
                # Flags de Qualidade
                'tem_periodo_datas_invalido': tem_periodo_datas_invalido,
                'tem_motivo_ausente': tem_motivo_ausente,
                'tem_justificativa_ausente': tem_justificativa_ausente,
                'tem_colaborador_ausente': tem_colaborador_ausente,
                'tem_matricula_ausente': tem_matricula_ausente,
                'tem_quantidade_zero': tem_quantidade_zero,
                'tem_falta_aprovada_nao_processada': tem_falta_aprovada_nao_processada,
                'tem_falta_horas_sem_salario_hora': tem_falta_horas_sem_salario_hora,
                'tem_qualquer_problema_dados': tem_qualquer_problema_dados,
                
                # Categorização
                'categoria_justificativa': categoria_justificativa
            }
            records.append(record)

    clean_rows_count = len(records)
    print(f"Total de registros lidos e processados: {clean_rows_count}")
    
    # Gravação do CSV limpo
    output_headers = list(records[0].keys())
    with open(OUTPUT_CSV, mode='w', encoding='utf-8', newline='') as outfile:
        writer = csv.DictWriter(outfile, fieldnames=output_headers)
        writer.writeheader()
        for rec in records:
            writer.writerow(rec)
    print(f"Base analítica salva em: {OUTPUT_CSV}")
    
    # --- PROCESSAMENTO DAS ESTATÍSTICAS PARA OS RELATÓRIOS ---
    unique_employees_ids = {r['id_colaborador'] for r in records if r['id_colaborador'] is not None}
    unique_employees_names = {r['nome_colaborador'] for r in records if r['nome_colaborador'] is not None}
    
    # Datas de faltas
    dates = [parse_datetime(r['inicio_falta']) for r in records if r['inicio_falta']]
    min_date = min(dates) if dates else None
    max_date = max(dates) if dates else None
    
    # Quantidades por tipo
    hourly_records_count = sum(1 for r in records if r['e_falta_horas'] is True)
    daily_records_count = sum(1 for r in records if r['e_falta_horas'] is False or r['e_falta_horas'] is None)
    
    sum_qty_occurrence = sum(r['quantidade_ocorrencia_falta'] for r in records)
    sum_qty_hourly = sum(r['quantidade_horas_falta'] for r in records)
    
    # Aprovados e processados
    approved_count = sum(1 for r in records if r['aprovado'] is True)
    processed_count = sum(1 for r in records if r['processado'] is True)
    approved_not_processed_count = sum(1 for r in records if r['tem_falta_aprovada_nao_processada'] is True)
    
    # Falhas de qualidade
    missing_reason_count = sum(1 for r in records if r['tem_motivo_ausente'] is True)
    missing_justification_count = sum(1 for r in records if r['tem_justificativa_ausente'] is True)
    invalid_date_range_count = sum(1 for r in records if r['tem_periodo_datas_invalido'] is True)
    missing_employee_count = sum(1 for r in records if r['tem_colaborador_ausente'] is True)
    missing_registry_count = sum(1 for r in records if r['tem_matricula_ausente'] is True)
    zero_qty_count = sum(1 for r in records if r['tem_quantidade_zero'] is True)
    hourly_no_wage_count = sum(1 for r in records if r['tem_falta_horas_sem_salario_hora'] is True)
    any_issue_count = sum(1 for r in records if r['tem_qualquer_problema_dados'] is True)
    
    # Distribuições
    reason_dist = Counter(r['codigo_motivo'] for r in records)
    doc_status_dist = Counter(r['status_documento'] for r in records)
    justification_cat_dist = Counter(r['categoria_justificativa'] for r in records)
    
    # Top 10 Colaboradores
    # 1. Por quantidade de registros (número de faltas/linhas)
    employee_records_counter = Counter(r['nome_colaborador'] for r in records if r['nome_colaborador'])
    top_10_employee_records = employee_records_counter.most_common(10)
    
    # 2. Por quantidade de ocorrências/dias (soma de quantidade_ocorrencia_falta)
    employee_occ_qty = defaultdict(float)
    # 3. Por quantidade de horas/aulas (soma de quantidade_horas_falta)
    employee_hour_qty = defaultdict(float)
    
    for r in records:
        name = r['nome_colaborador']
        if name:
            employee_occ_qty[name] += r['quantidade_ocorrencia_falta']
            employee_hour_qty[name] += r['quantidade_horas_falta']
            
    top_10_employee_occ = sorted(employee_occ_qty.items(), key=lambda x: x[1], reverse=True)[:10]
    top_10_employee_hour = sorted(employee_hour_qty.items(), key=lambda x: x[1], reverse=True)[:10]
    
    # Formatação das estatísticas em dicionário
    report_data = {
        'total_registros_original': original_rows,
        'total_registros_limpo': clean_rows_count,
        'total_colaboradores_unicos_id': len(unique_employees_ids),
        'total_colaboradores_unicos_nome': len(unique_employees_names),
        'periodo_minimo_faltas': format_datetime(min_date) if min_date else None,
        'periodo_maximo_faltas': format_datetime(max_date) if max_date else None,
        'registros_por_tipo_falta': {
            'horista_aula_periodo': hourly_records_count,
            'ocorrencia_dia': daily_records_count
        },
        'soma_quantidade_por_tipo': {
            'ocorrencia_dia': round(sum_qty_occurrence, 4),
            'horista_aula_periodo': round(sum_qty_hourly, 4)
        },
        'faltas_aprovadas': approved_count,
        'faltas_processadas': processed_count,
        'faltas_aprovadas_nao_processadas': approved_not_processed_count,
        'registros_sem_motivo': missing_reason_count,
        'registros_sem_justificativa': missing_justification_count,
        'registros_data_inconsistente': invalid_date_range_count,
        'problemas_qualidade': {
            'periodo_datas_invalido': invalid_date_range_count,
            'motivo_ausente': missing_reason_count,
            'justificativa_ausente': missing_justification_count,
            'colaborador_ausente': missing_employee_count,
            'matricula_ausente': missing_registry_count,
            'quantidade_zero_ou_nula': zero_qty_count,
            'falta_aprovada_nao_processada': approved_not_processed_count,
            'falta_horas_sem_salario_hora': hourly_no_wage_count,
            'total_com_qualquer_problema': any_issue_count
        },
        'top_10_colaboradores_por_registros': [
            {'nome': name, 'registros': count} for name, count in top_10_employee_records
        ],
        'top_10_colaboradores_por_quantidade_ocorrencia': [
            {'nome': name, 'quantidade': round(qty, 4)} for name, qty in top_10_employee_occ if qty > 0
        ],
        'top_10_colaboradores_por_quantidade_horas': [
            {'nome': name, 'quantidade': round(qty, 4)} for name, qty in top_10_employee_hour if qty > 0
        ],
        'distribuicao_por_motivo': {str(k) if k is not None else 'NULO': v for k, v in reason_dist.items()},
        'distribuicao_por_status_documento': {str(k) if k is not None else 'NULO': v for k, v in doc_status_dist.items()},
        'distribuicao_categoria_justificativa': {str(k) if k is not None else 'NULO': v for k, v in justification_cat_dist.items()},
        'validacao_colunas_duplicadas': {
            'colunas_analisadas': ['lcr_lack_id-2', 'lcr_datelack-2', 'processed-2'],
            'status_remocao': 'Removidas da base limpa',
            'valores_eram_identicos': duplicate_cols_match
        }
    }
    
    # Salvar relatório JSON
    with open(OUTPUT_JSON_REPORT, mode='w', encoding='utf-8') as json_file:
        json.dump(report_data, json_file, indent=2, ensure_ascii=False)
    print(f"Relatório de validação JSON salvo em: {OUTPUT_JSON_REPORT}")
    
    # Gerar Relatório Markdown
    generate_md_report(report_data)
    print(f"Relatório de validação Markdown salvo em: {OUTPUT_MD_REPORT}")

def generate_md_report(data):
    md_content = f"""# Relatório de Validação e Qualidade dos Dados - Absenteísmo

Este relatório resume os resultados do processamento, limpeza e qualidade de dados da extração bruta da tabela de faltas `lcr_lack`.

---

## 1. Métricas Gerais

* **Total de linhas no CSV original:** {data['total_registros_original']}
* **Total de linhas na base limpa:** {data['total_registros_limpo']}
* **Total de colaboradores únicos (por nome):** {data['total_colaboradores_unicos_nome']}
* **Total de colaboradores únicos (por ID):** {data['total_colaboradores_unicos_id']}
* **Período de faltas analisado:** {data['periodo_minimo_faltas']} até {data['periodo_maximo_faltas']}

---

## 2. Tipos de Faltas e Quantidades

As faltas foram categorizadas conforme a flag `e_falta_horas` para evitar a soma incorreta de unidades de medidas distintas (dias/ocorrências vs. horas/aulas).

* **Registros por tipo de falta:**
  * **Ocorrência ou Dia (`e_falta_horas = False`):** {data['registros_por_tipo_falta']['ocorrencia_dia']}
  * **Horista, Aula ou Período (`e_falta_horas = True`):** {data['registros_por_tipo_falta']['horista_aula_periodo']}
* **Soma de quantidades por tipo:**
  * **Total em Faltas por Dia/Ocorrência:** {data['soma_quantidade_por_tipo']['ocorrencia_dia']}
  * **Total em Horas/Aulas de Falta:** {data['soma_quantidade_por_tipo']['horista_aula_periodo']}

---

## 3. Status de Aprovação e Processamento

* **Faltas Aprovadas (`aprovado = True`):** {data['faltas_aprovadas']}
* **Faltas Processadas (`processado = True`):** {data['faltas_processadas']}
* **Faltas Aprovadas mas Não Processadas:** {data['faltas_aprovadas_nao_processadas']}

---

## 4. Indicadores de Qualidade de Dados (Inconsistências)

Foram mapeadas as seguintes flags de problemas encontrados nos dados:

| Indicador de Qualidade | Quantidade de Registros | Descrição |
| :--- | :---: | :--- |
| **Período de datas inválido** | {data['problemas_qualidade']['periodo_datas_invalido']} | Data final anterior à data inicial |
| **Motivo ausente** | {data['problemas_qualidade']['motivo_ausente']} | Campo de código de motivo vazio |
| **Justificativa ausente** | {data['problemas_qualidade']['justificativa_ausente']} | Texto da justificativa vazio |
| **Colaborador ausente** | {data['problemas_qualidade']['colaborador_ausente']} | ID ou nome do funcionário não preenchido |
| **Matrícula ausente** | {data['problemas_qualidade']['matricula_ausente']} | Registro de matrícula vazio |
| **Quantidade zero ou nula** | {data['problemas_qualidade']['quantidade_zero_ou_nula']} | Quantidade bruta <= 0 ou nula |
| **Aprovada e Não Processada** | {data['problemas_qualidade']['falta_aprovada_nao_processada']} | Falta de aprovação administrativa pendente de sincronização |
| **Falta Horas sem Salário-Hora** | {data['problemas_qualidade']['falta_horas_sem_salario_hora']} | Flag de horas ativa mas sem tabela salarial associada |
| **TOTAL COM ALGUM PROBLEMA** | **{data['problemas_qualidade']['total_com_qualquer_problema']}** | Registros que ativaram ao menos uma das flags anteriores |

---

## 5. Distribuição por Classificação de Justificativa

* **ATESTADO_MEDICO:** {data['distribuicao_categoria_justificativa'].get('ATESTADO_MEDICO', 0)}
* **NAO_DESCONTAR:** {data['distribuicao_categoria_justificativa'].get('NAO_DESCONTAR', 0)}
* **RELACIONADO_SAUDE:** {data['distribuicao_categoria_justificativa'].get('RELACIONADO_SAUDE', 0)}
* **OUTRO:** {data['distribuicao_categoria_justificativa'].get('OUTRO', 0)}
* **VAZIO:** {data['distribuicao_categoria_justificativa'].get('VAZIO', 0)}

---

## 6. Distribuições de Negócio

### Distribuição por Motivo (`codigo_motivo`)
"""
    for motivo, qtd in sorted(data['distribuicao_por_motivo'].items(), key=lambda x: x[1], reverse=True):
        md_content += f"* **Código {motivo}:** {qtd} ocorrências\n"
        
    md_content += """
### Distribuição por Status do Documento (`status_documento`)
"""
    for status, qtd in sorted(data['distribuicao_por_status_documento'].items(), key=lambda x: x[1], reverse=True):
        md_content += f"* **Status {status}:** {qtd} ocorrências\n"
        
    md_content += """
---

## 7. Rankings de Colaboradores (Top 10)

### Top 10 por Quantidade de Registros (Linhas de Faltas)
| Colaborador | Ocorrências |
| :--- | :---: |
"""
    for item in data['top_10_colaboradores_por_registros']:
        md_content += f"| {item['nome']} | {item['registros']} |\n"
        
    md_content += """
### Top 10 por Quantidade total de Dias/Ocorrências (`quantidade_ocorrencia_falta` > 0)
| Colaborador | Dias de Falta |
| :--- | :---: |
"""
    for item in data['top_10_colaboradores_por_quantidade_ocorrencia']:
        md_content += f"| {item['nome']} | {item['quantidade']} |\n"
        
    md_content += """
### Top 10 por Quantidade total de Horas/Aulas (`quantidade_horas_falta` > 0)
| Colaborador | Horas de Falta |
| :--- | :---: |
"""
    for item in data['top_10_colaboradores_por_quantidade_horas']:
        md_content += f"| {item['nome']} | {item['quantidade']} |\n"

    md_content += f"""
---

## 8. Verificação de Colunas Técnicas Duplicadas

Foram encontradas as seguintes colunas de controle do iDempiere com o sufixo `-2`. O script validou a igualdade dos dados com suas respectivas colunas primárias:

* **`lcr_lack_id-2`** é igual a **`lcr_lack_id`**? {'Sim' if data['validacao_colunas_duplicadas']['valores_eram_identicos']['lcr_lack_id'] else 'Não'}
* **`lcr_datelack-2`** é igual a **`lcr_datelack`**? {'Sim' if data['validacao_colunas_duplicadas']['valores_eram_identicos']['lcr_datelack'] else 'Não'}
* **`processed-2`** é igual a **`processed`**? {'Sim' if data['validacao_colunas_duplicadas']['valores_eram_identicos']['processed'] else 'Não'}

Como resultado, as colunas duplicadas foram **removidas** e não estão presentes no CSV analítico final, eliminando dados redundantes.
"""

    with open(OUTPUT_MD_REPORT, mode='w', encoding='utf-8') as md_file:
        md_file.write(md_content)

if __name__ == '__main__':
    main()
