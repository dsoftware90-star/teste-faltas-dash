-- Esquema de Banco de Dados SQL - Tabela Analítica de Faltas (fact_absence)
-- Banco de dados alvo: PostgreSQL (ou similar compatível com SQL padrão)

CREATE TABLE fact_absence (
    -- Campos Originais do ERP Mapeados
    id_falta INT PRIMARY KEY,
    nome_empresa VARCHAR(255),
    id_colaborador INT,
    id_parceiro_negocio INT,
    matricula_colaborador VARCHAR(50),
    nome_colaborador VARCHAR(255),
    inicio_falta TIMESTAMP,
    fim_falta TIMESTAMP,
    quantidade_bruta NUMERIC(10, 4),
    e_falta_horas BOOLEAN DEFAULT FALSE,
    id_salario_hora INT,
    texto_justificativa TEXT,
    codigo_motivo VARCHAR(50),
    codigo_motivo_complementar VARCHAR(50),
    justificativa_inicial TEXT,
    justificativa_complementar TEXT,
    status_documento VARCHAR(50),
    aprovado BOOLEAN DEFAULT FALSE,
    enviado_para_aprovacao BOOLEAN DEFAULT FALSE,
    verificado_por_coordenacao BOOLEAN DEFAULT FALSE,
    processado BOOLEAN DEFAULT FALSE,
    id_periodo INT,
    id_tipo_documento INT,
    criado_em TIMESTAMP,
    criado_por INT,
    atualizado_em TIMESTAMP,
    atualizado_por INT,
    uuid_falta VARCHAR(50) UNIQUE,

    -- Campos Derivados
    data_falta DATE,
    ano_falta INT,
    mes_falta INT,
    mes_falta_rotulo VARCHAR(7), -- Formato 'YYYY-MM'
    dia_semana_falta INT, -- 1 (Segunda) a 7 (Domingo)
    hora_inicio TIME,
    hora_fim TIME,
    tipo_quantidade VARCHAR(50), -- OCORRENCIA_OU_DIA ou HORISTA_OU_AULA
    quantidade_ocorrencia_falta NUMERIC(10, 4) DEFAULT 0.0,
    quantidade_horas_falta NUMERIC(10, 4) DEFAULT 0.0,

    -- Flags de Qualidade de Dados (DQ)
    tem_periodo_datas_invalido BOOLEAN DEFAULT FALSE,
    tem_motivo_ausente BOOLEAN DEFAULT FALSE,
    tem_justificativa_ausente BOOLEAN DEFAULT FALSE,
    tem_colaborador_ausente BOOLEAN DEFAULT FALSE,
    tem_matricula_ausente BOOLEAN DEFAULT FALSE,
    tem_quantidade_zero BOOLEAN DEFAULT FALSE,
    tem_falta_aprovada_nao_processada BOOLEAN DEFAULT FALSE,
    tem_falta_horas_sem_salario_hora BOOLEAN DEFAULT FALSE,
    tem_qualquer_problema_dados BOOLEAN DEFAULT FALSE,

    -- Classificação de Justificativa
    categoria_justificativa VARCHAR(50) -- ATESTADO_MEDICO, NAO_DESCONTAR, RELACIONADO_SAUDE, OUTRO, VAZIO
);

-- Comentários da Tabela e Colunas (Metadados do BD em português)
COMMENT ON TABLE fact_absence IS 'Tabela analítica padronizada de faltas dos colaboradores, limpa e enriquecida para uso em dashboards de absenteísmo.';

COMMENT ON COLUMN fact_absence.id_falta IS 'ID único da falta vindo do ERP (lcr_lack_id).';
COMMENT ON COLUMN fact_absence.nome_empresa IS 'Nome amigável da empresa ou unidade (empresa).';
COMMENT ON COLUMN fact_absence.id_colaborador IS 'Identificador do colaborador no RH (hr_employee_id).';
COMMENT ON COLUMN fact_absence.id_parceiro_negocio IS 'Identificador do parceiro de negócios no ERP (c_bpartner_id).';
COMMENT ON COLUMN fact_absence.matricula_colaborador IS 'Matrícula de registro do funcionário (lcr_registry).';
COMMENT ON COLUMN fact_absence.nome_colaborador IS 'Nome completo do funcionário (name).';
COMMENT ON COLUMN fact_absence.inicio_falta IS 'Data e hora do início da falta (lcr_datelack).';
COMMENT ON COLUMN fact_absence.fim_falta IS 'Data e hora do término da falta (lcr_datelackend).';
COMMENT ON COLUMN fact_absence.quantidade_bruta IS 'Quantidade de falta lançada brutamente (lcr_qtd).';
COMMENT ON COLUMN fact_absence.e_falta_horas IS 'Indica se o lançamento é por horas/aulas (Y) ou dia/ocorrência (N).';
COMMENT ON COLUMN fact_absence.id_salario_hora IS 'ID da tabela de salário horista associado se aplicável (lcr_hourlywage_id).';
COMMENT ON COLUMN fact_absence.texto_justificativa IS 'Texto completo com a justificativa descrita no ERP.';
COMMENT ON COLUMN fact_absence.codigo_motivo IS 'Código identificador do motivo principal da falta (reasonpi).';
COMMENT ON COLUMN fact_absence.codigo_motivo_complementar IS 'Código identificador do motivo complementar da falta (reasonpc).';
COMMENT ON COLUMN fact_absence.justificativa_inicial IS 'Justificativa inicial em texto livre (justificationpi).';
COMMENT ON COLUMN fact_absence.justificativa_complementar IS 'Justificativa complementar em texto livre (justificationpc).';
COMMENT ON COLUMN fact_absence.status_documento IS 'Status do documento no ERP (docstatus).';
COMMENT ON COLUMN fact_absence.aprovado IS 'Indica se a falta foi administrativamente aprovada (isapproved).';
COMMENT ON COLUMN fact_absence.enviado_para_aprovacao IS 'Indica se foi submetido a aprovação (issubmitapproval).';
COMMENT ON COLUMN fact_absence.verificado_por_coordenacao IS 'Indica se a coordenação revisou a ocorrência (ischeckcord).';
COMMENT ON COLUMN fact_absence.processado IS 'Indica se a falta foi totalmente processada no ERP (processed).';
COMMENT ON COLUMN fact_absence.id_periodo IS 'ID do período/competência contábil (c_period_id).';
COMMENT ON COLUMN fact_absence.id_tipo_documento IS 'ID do tipo de documento do ERP (c_doctype_id).';
COMMENT ON COLUMN fact_absence.criado_em IS 'Data e hora de criação do registro no banco de dados do ERP.';
COMMENT ON COLUMN fact_absence.criado_por IS 'ID do usuário criador do registro.';
COMMENT ON COLUMN fact_absence.atualizado_em IS 'Data e hora da última modificação do registro.';
COMMENT ON COLUMN fact_absence.atualizado_por IS 'ID do usuário atualizador do registro.';
COMMENT ON COLUMN fact_absence.uuid_falta IS 'Código UUID único do registro (lcr_lack_uu).';

-- Metadados de Campos Derivados
COMMENT ON COLUMN fact_absence.data_falta IS 'Data correspondente ao início da falta (YYYY-MM-DD).';
COMMENT ON COLUMN fact_absence.ano_falta IS 'Ano numérico de início da falta.';
COMMENT ON COLUMN fact_absence.mes_falta IS 'Mês numérico de início da falta.';
COMMENT ON COLUMN fact_absence.mes_falta_rotulo IS 'Rótulo formatado do mês da falta (YYYY-MM).';
COMMENT ON COLUMN fact_absence.dia_semana_falta IS 'Dia da semana numérico correspondente (1 = Segunda, 7 = Domingo).';
COMMENT ON COLUMN fact_absence.hora_inicio IS 'Horário de início da falta (HH:MM:SS).';
COMMENT ON COLUMN fact_absence.hora_fim IS 'Horário de fim da falta (HH:MM:SS).';
COMMENT ON COLUMN fact_absence.tipo_quantidade IS 'Especifica o tipo de unidade de medida (OCORRENCIA_OU_DIA ou HORISTA_OU_AULA).';
COMMENT ON COLUMN fact_absence.quantidade_ocorrencia_falta IS 'Quantidade de faltas expressas em dias/ocorrências (zero se e_falta_horas for True).';
COMMENT ON COLUMN fact_absence.quantidade_horas_falta IS 'Quantidade de faltas expressas em horas/aulas (zero se e_falta_horas for False).';

-- Metadados de Flags de Qualidade
COMMENT ON COLUMN fact_absence.tem_periodo_datas_invalido IS 'Flag indicativa de que a data de fim é anterior à data de início.';
COMMENT ON COLUMN fact_absence.tem_motivo_ausente IS 'Flag indicativa de que o motivo da falta está vazio.';
COMMENT ON COLUMN fact_absence.tem_justificativa_ausente IS 'Flag indicativa de que o texto explicativo da justificativa está vazio.';
COMMENT ON COLUMN fact_absence.tem_colaborador_ausente IS 'Flag indicativa de que o registro não está associado a um id ou nome de colaborador.';
COMMENT ON COLUMN fact_absence.tem_matricula_ausente IS 'Flag indicativa de que a matrícula do colaborador não está preenchida.';
COMMENT ON COLUMN fact_absence.tem_quantidade_zero IS 'Flag indicativa de que a quantidade registrada é zero, nula ou negativa.';
COMMENT ON COLUMN fact_absence.tem_falta_aprovada_nao_processada IS 'Flag indicativa de falta que está aprovada mas ainda não foi processada (processed = False).';
COMMENT ON COLUMN fact_absence.tem_falta_horas_sem_salario_hora IS 'Flag indicativa de falta em horas sem uma correspondente tabela salarial vinculada.';
COMMENT ON COLUMN fact_absence.tem_qualquer_problema_dados IS 'Filtro mestre que indica se o registro ativou qualquer uma das inconsistências acima.';

-- Metadados da Categorização
COMMENT ON COLUMN fact_absence.categoria_justificativa IS 'Classificação da justificativa com base nos comentários (ATESTADO_MEDICO, NAO_DESCONTAR, RELACIONADO_SAUDE, OUTRO, VAZIO).';
