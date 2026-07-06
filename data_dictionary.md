# Dicionário de Dados - Tabela Analítica de Faltas (fact_absence)

Esta documentação descreve a estrutura da tabela analítica `fact_absence`, projetada como a tabela fato para o dashboard de absenteísmo e faltas. Os dados são oriundos da tabela bruta de faltas `lcr_lack` do iDempiere.

---

## 1. Estrutura de Campos Mapeados do ERP

| Nome do Campo Analítico | Tipo de Dado | Campo de Origem | Descrição | Exemplo de Valor |
| :--- | :--- | :--- | :--- | :--- |
| **`id_falta`** | `INTEGER` | `lcr_lack_id` | Chave primária da falta no ERP. | `2066792` |
| **`nome_empresa`** | `VARCHAR` | `empresa` | Nome amigável da empresa/organização. | `Apel Matriz` |
| **`id_colaborador`** | `INTEGER` | `hr_employee_id` | Identificador do colaborador no módulo de RH. | `2002716` |
| **`id_parceiro_negocio`** | `INTEGER` | `c_bpartner_id` | Identificador do parceiro de negócio (entidade base). | `2006831` |
| **`matricula_colaborador`**| `VARCHAR` | `lcr_registry` | Matrícula de registro interno do colaborador. | `1067` |
| **`nome_colaborador`** | `VARCHAR` | `name` | Nome completo do colaborador. | `FRANCISCO JOSE DA SILVA CORDEIRO` |
| **`inicio_falta`** | `TIMESTAMP` | `lcr_datelack` | Data e hora de início do período da falta. | `2026-05-15 07:00:00` |
| **`fim_falta`** | `TIMESTAMP` | `lcr_datelackend` | Data e hora de término do período da falta. | `2026-05-15 17:00:00` |
| **`quantidade_bruta`** | `NUMERIC` | `lcr_qtd` | Valor bruto da quantidade da falta lançado no ERP. | `1.0` ou `3.0` |
| **`e_falta_horas`** | `BOOLEAN` | `lcr_hoursalary` | Flag indicando se a falta é em horas/aulas (`True`) ou ocorrências/dias (`False`). | `True` |
| **`id_salario_hora`** | `INTEGER` | `lcr_hourlywage_id` | Identificador do salário-hora associado (quando aplicável). | `2000033` |
| **`texto_justificativa`** | `TEXT` | `lcr_justification` | Justificativa preenchida no ERP (livre, com quebras de linha). | `O colaborador apresentou atestado.` |
| **`codigo_motivo`** | `VARCHAR` | `reasonpi` | Código identificador do motivo inicial da falta. | `15` |
| **`codigo_motivo_complementar`**| `VARCHAR`| `reasonpc` | Código de motivo complementar ou detalhado. | `17` |
| **`justificativa_inicial`**| `TEXT` | `justificationpi` | Justificativa fornecida no momento do registro inicial. | `Apresentou atestado.` |
| **`justificativa_complementar`**| `TEXT`| `justificationpc` | Justificativa fornecida em etapas complementares. | `Aprovado por coordenação.` |
| **`status_documento`** | `VARCHAR` | `docstatus` | Código de status do documento no ERP (ex: `AP` para Aprovado). | `AP` |
| **`aprovado`** | `BOOLEAN` | `isapproved` | Flag indicando se o registro de falta foi aprovado. | `True` |
| **`enviado_para_aprovacao`**| `BOOLEAN` | `issubmitapproval` | Flag indicando se foi enviado para fluxo de aprovação. | `True` |
| **`verificado_por_coordenacao`**| `BOOLEAN`| `ischeckcord` | Flag indicando se a coordenação revisou a ocorrência. | `True` |
| **`processado`** | `BOOLEAN` | `processed` | Flag indicando se o documento foi totalmente processado no ERP.| `False` |
| **`id_periodo`** | `INTEGER` | `c_period_id` | Identificador da competência/período contábil no ERP. | `2000220` |
| **`id_tipo_documento`** | `INTEGER` | `c_doctype_id` | Identificador do tipo de documento do ERP. | `22000572` |
| **`criado_em`** | `TIMESTAMP` | `created` | Data e hora de criação do registro no ERP. | `2026-05-19 08:10:25` |
| **`criado_por`** | `INTEGER` | `createdby` | ID do usuário que criou o registro. | `2039347` |
| **`atualizado_em`** | `TIMESTAMP` | `updated` | Data e hora da última atualização do registro. | `2026-05-22 07:27:15` |
| **`atualizado_por`** | `INTEGER` | `updatedby` | ID do usuário que realizou a última atualização. | `2018436` |
| **`uuid_falta`** | `VARCHAR` | `lcr_lack_uu` | Identificador único universal (UUID) da falta no ERP. | `62b2fe80-02d7-4ff9-8b59-8eb7cbb27224` |

---

## 2. Campos Derivados e Métricas do Dashboard

Estes campos foram gerados para facilitar agregações de tempo, dia da semana e cálculo correto das quantidades analíticas.

| Campo Derivado | Tipo de Dado | Regra de Cálculo | Finalidade / Significado |
| :--- | :--- | :--- | :--- |
| **`data_falta`** | `DATE` | Apenas a porção de data de `inicio_falta` (`YYYY-MM-DD`). | Filtragem e agregação diária no painel. |
| **`ano_falta`** | `INTEGER` | Ano extraído de `inicio_falta` (`YYYY`). | Agregações anuais. |
| **`mes_falta`** | `INTEGER` | Mês extraído de `inicio_falta` (`1` a `12`). | Agregações mensais. |
| **`mes_falta_rotulo`**| `VARCHAR` | Formato `YYYY-MM` extraído de `inicio_falta`. | Rótulo cronológico do eixo X em gráficos. |
| **`dia_semana_falta`**| `INTEGER` | Dia da semana ISO do `inicio_falta` (`1` - Segunda a `7` - Domingo). | Análise de absenteísmo por dia da semana. |
| **`hora_inicio`** | `TIME` | Apenas a porção de hora de `inicio_falta` (`HH:MM:SS`). | Análise de horários de início de faltas. |
| **`hora_fim`** | `TIME` | Apenas a porção de hora de `fim_falta` (`HH:MM:SS`). | Análise de horários de término de faltas. |
| **`tipo_quantidade`** | `VARCHAR` | Se `e_falta_horas` for `True` → `'HORISTA_OU_AULA'`. Caso contrário → `'OCORRENCIA_OU_DIA'`. | Define a métrica a ser aplicada para evitar somas incorretas de unidades diferentes. |
| **`quantidade_ocorrencia_falta`** | `NUMERIC` | Igual a `quantidade_bruta` se `e_falta_horas` é `False`, senão `0.0`. | Total acumulado de faltas de dias inteiros ou ocorrências fechadas. |
| **`quantidade_horas_falta`** | `NUMERIC` | Igual a `quantidade_bruta` se `e_falta_horas` é `True`, senão `0.0`. | Total acumulado de faltas medidas em horas ou blocos de aulas. |

---

## 3. Flags de Qualidade de Dados (Data Quality)

Estes campos são booleanos e ajudam a filtrar e auditar a qualidade das informações sem excluir registros da base.

| Flag de Qualidade | Regra de Ativação (`True`) | Impacto Analítico |
| :--- | :--- | :--- |
| **`tem_periodo_datas_invalido`** | `fim_falta` < `inicio_falta` | Indica erro operacional no lançamento de datas de término. |
| **`tem_motivo_ausente`** | `codigo_motivo` é nulo/vazio. | Impede a correta categorização da causa da ausência. |
| **`tem_justificativa_ausente`**| `texto_justificativa` é nulo/vazio. | Falta sem comentário ou anexo justificado. |
| **`tem_colaborador_ausente`** | `id_colaborador` ou `nome_colaborador` é nulo. | Registro órfão que não vincula a um colaborador. |
| **`tem_matricula_ausente`** | `matricula_colaborador` é nulo/vazio. | Falta de dados cadastrais da matrícula. |
| **`tem_quantidade_zero`** | `quantidade_bruta` <= 0 ou nula. | Registro inconsistente (falta registrada com valor zero). |
| **`tem_falta_aprovada_nao_processada`** | `aprovado` = `True` e `processado` = `False`. | Registros marcados como aprovados mas ainda não fechados/sincronizados. |
| **`tem_falta_horas_sem_salario_hora`** | `e_falta_horas` = `True` e `id_salario_hora` é nulo.| Falta do tipo horista sem associação da tabela de hora salarial. |
| **`tem_qualquer_problema_dados`**| Qualquer uma das flags acima for `True`. | Filtro mestre no painel para isolar registros com problemas de consistência. |

---

## 4. Classificação das Justificativas (`categoria_justificativa`)

Facilita agrupamentos categóricos rápidos no painel a partir do processamento textual da justificativa.

| Categoria | Regra Textual (Case-Insensitive) |
| :--- | :--- |
| **`VAZIO`** | Se a justificativa for nula ou contiver apenas espaços em branco. |
| **`ATESTADO_MEDICO`** | Se contiver o termo **"atestado"**. |
| **`NAO_DESCONTAR`** | Se contiver a expressão **"não descontar"** ou **"nao descontar"**. |
| **`RELACIONADO_SAUDE`** | Se contiver termos como **"doença"**, **"doenca"**, **"medico"**, **"médico"**, **"saude"**, **"saúde"**, **"clinica"**, **"clínica"**, **"hospital"**, **"exame"**, **"tratamento"**, **"consulta"**, **"cirurgia"**, **"odontologico"**, **"odontológico"** ou **"odontologo"**, e não tiver sido capturado pela regra de `ATESTADO_MEDICO`. |
| **`OUTRO`** | Se o campo estiver preenchido mas não se enquadrar nas regras anteriores. |
