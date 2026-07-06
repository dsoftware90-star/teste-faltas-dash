# Relatório de Validação e Qualidade dos Dados - Absenteísmo

Este relatório resume os resultados do processamento, limpeza e qualidade de dados da extração bruta da tabela de faltas `lcr_lack`.

---

## 1. Métricas Gerais

* **Total de linhas no CSV original:** 203
* **Total de linhas na base limpa:** 203
* **Total de colaboradores únicos (por nome):** 52
* **Total de colaboradores únicos (por ID):** 52
* **Período de faltas analisado:** 2026-04-16 07:00:00 até 2026-05-15 13:30:00

---

## 2. Tipos de Faltas e Quantidades

As faltas foram categorizadas conforme a flag `e_falta_horas` para evitar a soma incorreta de unidades de medidas distintas (dias/ocorrências vs. horas/aulas).

* **Registros por tipo de falta:**
  * **Ocorrência ou Dia (`e_falta_horas = False`):** 74
  * **Horista, Aula ou Período (`e_falta_horas = True`):** 129
* **Soma de quantidades por tipo:**
  * **Total em Faltas por Dia/Ocorrência:** 74.0
  * **Total em Horas/Aulas de Falta:** 461.0

---

## 3. Status de Aprovação e Processamento

* **Faltas Aprovadas (`aprovado = True`):** 203
* **Faltas Processadas (`processado = True`):** 0
* **Faltas Aprovadas mas Não Processadas:** 203

---

## 4. Indicadores de Qualidade de Dados (Inconsistências)

Foram mapeadas as seguintes flags de problemas encontrados nos dados:

| Indicador de Qualidade | Quantidade de Registros | Descrição |
| :--- | :---: | :--- |
| **Período de datas inválido** | 2 | Data final anterior à data inicial |
| **Motivo ausente** | 60 | Campo de código de motivo vazio |
| **Justificativa ausente** | 0 | Texto da justificativa vazio |
| **Colaborador ausente** | 0 | ID ou nome do funcionário não preenchido |
| **Matrícula ausente** | 0 | Registro de matrícula vazio |
| **Quantidade zero ou nula** | 0 | Quantidade bruta <= 0 ou nula |
| **Aprovada e Não Processada** | 203 | Falta de aprovação administrativa pendente de sincronização |
| **Falta Horas sem Salário-Hora** | 0 | Flag de horas ativa mas sem tabela salarial associada |
| **TOTAL COM ALGUM PROBLEMA** | **62** | Registros que ativaram ao menos uma das flags anteriores |

---

## 5. Distribuição por Classificação de Justificativa

* **ATESTADO_MEDICO:** 190
* **NAO_DESCONTAR:** 5
* **RELACIONADO_SAUDE:** 4
* **OUTRO:** 4
* **VAZIO:** 0

---

## 6. Distribuições de Negócio

### Distribuição por Motivo (`codigo_motivo`)
* **Código 15:** 130 ocorrências
* **Código NULO:** 60 ocorrências
* **Código 17:** 12 ocorrências
* **Código 18:** 1 ocorrências

### Distribuição por Status do Documento (`status_documento`)
* **Status AP:** 203 ocorrências

---

## 7. Rankings de Colaboradores (Top 10)

### Top 10 por Quantidade de Registros (Linhas de Faltas)
| Colaborador | Ocorrências |
| :--- | :---: |
| CRISTIANE MARIA CHAVES ALMEIDA | 39 |
| ANTONIO ZILTON HERCULES DA SILVA | 20 |
| LEONARDO DE ASSIS OLIVEIRA | 19 |
| ZENAIDE FREIRES CAVALCANTE | 12 |
| SARA BEATRIZ COELHO BESSA | 11 |
| CHRISTOPHER PHILLIP MESQUITA | 10 |
| ELAINE BEZERRA PITOMBEIRA | 7 |
| KEDMA ROBERTA NUNES OLIVEIRA LOUREIRO LIMA | 4 |
| LUANNA MARTINS ARAUJO | 4 |
| HENRIQUE DOS SANTOS BARROS | 4 |

### Top 10 por Quantidade total de Dias/Ocorrências (`quantidade_ocorrencia_falta` > 0)
| Colaborador | Dias de Falta |
| :--- | :---: |
| ZENAIDE FREIRES CAVALCANTE | 12.0 |
| ELAINE BEZERRA PITOMBEIRA | 7.0 |
| LUANNA MARTINS ARAUJO | 4.0 |
| HENRIQUE DOS SANTOS BARROS | 4.0 |
| JOSE IGOR OLIVEIRA SILVA | 3.0 |
| VICTOR CARNEIRO ARAUJO | 3.0 |
| MONICA FERREIRA ALBUQUERQUE | 3.0 |
| LETICIA MORAIS | 3.0 |
| FRANCISCO JOSE RODRIGUES MOITA | 3.0 |
| ERIVANDO DE SOUSA SILVA | 3.0 |

### Top 10 por Quantidade total de Horas/Aulas (`quantidade_horas_falta` > 0)
| Colaborador | Horas de Falta |
| :--- | :---: |
| CRISTIANE MARIA CHAVES ALMEIDA | 156.0 |
| ANTONIO ZILTON HERCULES DA SILVA | 80.0 |
| LEONARDO DE ASSIS OLIVEIRA | 66.0 |
| SARA BEATRIZ COELHO BESSA | 27.0 |
| PATRICK DE ARAUJO SILVA | 25.0 |
| KEDMA ROBERTA NUNES OLIVEIRA LOUREIRO LIMA | 20.0 |
| CHRISTOPHER PHILLIP MESQUITA | 16.0 |
| GUSTAVO DE CARVALHO MOURAO | 12.0 |
| WLADYANE PONTES FERREIRA | 9.0 |
| THAYS ESTEFHANY LIMA ARRUDA | 7.0 |

---

## 8. Verificação de Colunas Técnicas Duplicadas

Foram encontradas as seguintes colunas de controle do iDempiere com o sufixo `-2`. O script validou a igualdade dos dados com suas respectivas colunas primárias:

* **`lcr_lack_id-2`** é igual a **`lcr_lack_id`**? Sim
* **`lcr_datelack-2`** é igual a **`lcr_datelack`**? Sim
* **`processed-2`** é igual a **`processed`**? Sim

Como resultado, as colunas duplicadas foram **removidas** e não estão presentes no CSV analítico final, eliminando dados redundantes.
