# Registro de validação

## Contrato
PLAN.md e AGENTS.md registram o planejamento aprovado, as duas rubricas, escopo educacional, seis módulos e estratégia de simulações. Etapa documental: não há interface para inspeção visual.

As próximas entradas registrarão comandos efetivamente executados e evidências, sem antecipar resultados.

## Base visual e navegação
Build e lint aprovados. Playwright: 1 teste aprovado (Home, login, sessão, logout e larguras 375/768/1024/1440). Capturas desktop/mobile inspecionadas; sem overflow. Testes usam Playwright TypeScript, pois o runtime Python não dispõe de Playwright. Dependências auditadas após atualização do Vitest: zero vulnerabilidades. Módulos operacionais ainda são etapas seguintes.


## CRM e persistência
Cinco testes de domínio aprovados, build/typecheck/lint aprovados. E2E confirmou proposta da Home no CRM, edição do funil, persistência após reload e filtros. Corrigida associação dos rótulos dos filtros. Capturas CRM desktop/mobile inspecionadas; tabelas com rolagem própria. CRM carregado sob demanda para separar Recharts da Home.


## Copy e mídia
Build/lint e seis testes de domínio aprovados. E2E de recomendação → copy → mídia, edição, salvamento, vídeo 9:16, reprodução/pausa e persistência aprovado. Capturas de criação desktop/mobile inspecionadas. Ajustada captura para iniciar no topo e evitar deslocamento aparente dos elementos fixos. Geração inteiramente local e identificada.


## Campanhas e auditoria
Onze testes de domínio aprovados. E2E validou bloqueio inicial, reprovação mesmo com aceite, correção, parecer favorável, ativação, geração de 3 leads/1 matrícula, edição com pausa e persistência. Capturas de pareceres e gestor inspecionadas. Dados iniciais ajustados para que a campanha TikTok use vídeo 9:16. Aceite atual permanece visível após nova revisão.

