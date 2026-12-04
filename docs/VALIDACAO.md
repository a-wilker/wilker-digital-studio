# Registro de validação

## Auditoria final — 04/12/2026

Comparação integral dos dois PDFs registrada em [AUDITORIA-FINAL.md](AUDITORIA-FINAL.md), com requisitos, páginas, funcionalidade, evidência e status. Reproduzidos antes da correção: janela temporal divergente, reatribuição de resultados ao editar campanha, promessa no título da mídia ignorada, copy desatualizada após mudar contexto e corte de conteúdo longo na prévia 1:1 mobile.

Após as correções: 17 testes de domínio e 11 E2E aprovados; lint, typecheck, build, teste estático em subpasta e YAML do workflow aprovados. Capturas dos seis módulos inspecionadas; montagem em evidencias/auditoria-final.png e exemplo de texto longo em evidencias/midia-texto-longo.png. Identidade, escopo e dependências preservados.

Remoto origin configurado para a-wilker/wilker-digital-studio após confirmar a conta/repositório pela conexão GitHub. API e git ls-remote confirmaram repositório vazio; has_pages=false. Publicação preparada, sem push/deploy nesta etapa. README atualizado com destino e instruções. Autoria real, pitch e envio permanecem pendentes. As entradas abaixo são o histórico das entregas anteriores.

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


## Revisão final funcional e visual
13 testes de domínio e 7 testes E2E aprovados; build, TypeScript e lint aprovados. Cinco módulos verificados em 375/768/1024/1440, além da Home. Capturas e montagem docs/evidencias/revisao-visual.png inspecionadas. Testados: caminhos de criação integrados, filtros, persistência, auditoria, estado após edição, menu mobile, rótulos, erros de execução, dados corrompidos e falha de gravação.
Correções da revisão: associação de labels, foco do atalho de conteúdo, preservação do plano escolhido no CTA, filtros do CRM na URL, validação dos registros locais, reset seguro com recarga, fontes latinas locais e código formatado. Uma tentativa de content-visibility provocou overflow ao redimensionar; foi removida e a suíte completa passou. Não há auditoria automatizada WCAG completa nem teste manual com leitor de tela; não se declara certificação de acessibilidade.


## Entrega e GitHub Pages
Build de produção aprovado e inspecionado visualmente. npm run test:pages aprovou serviço estático em /wilker-digital-studio/, Home, login, cinco módulos, recarga e assets sem 404 ou erros JavaScript. YAML do workflow validado com js-yaml. README, matriz das duas rubricas e roteiro de nove minutos revisados. git diff --check sem erros. Workflow remoto não executado; repositório remoto e Pages ainda não configurados. Nomes/contribuições e ensaio dependem da dupla.

