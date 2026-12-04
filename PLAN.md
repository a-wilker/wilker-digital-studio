# Plano aprovado — Wilker Digital Studio

## Objetivo
Agência de marketing digital com IA simulada especializada no mercado educacional. Captação de alunos, matrículas, retenção e desempenho. MVP simples, gratuito e demonstrável em 8–10 minutos por dois integrantes.

## Fontes e rubricas
Dois PDFs em docs. O desafio distribui: arquitetura 3,0; CRM 2,5; UX 2,0; auditoria 1,5; pitch 1,0. O guia distribui: Home 1,5; CRM 2,5; módulos IA 2,5; auditoria 1,5; UX 1,0; pitch 1,0. Cobrir ambas. A imagem de arquitetura do guia está ausente/ilegível; usar tabela textual da página 3.

## Entregas obrigatórias
0. Login simulado com sessão e logout.
1. Home responsiva, proposta de valor, três pacotes e CTA que gera lead comercial.
2. CRM com instituições, leads, campanhas, filtros coerentes, edição do funil, leads/matrículas/conversão/investimento/ROI/custo por matrícula/retenção, gráficos e recomendação explicável acionável.
3. Copy: post, anúncio, roteiro; objetivos; gatilhos; oferta, preço, condições, garantia; prompt editável; geração dinâmica, edição e salvamento.
4. Mídia: imagem/vídeo, 1:1/9:16, duração, objetivo no funil, prévia dinâmica/storyboard temporizado e salvamento.
5. Gestor: orgânico/pago, quatro conexões fictícias (Meta, Google, TikTok, LinkedIn), peças relacionadas, orçamento, ativação/pausa e simulação explícita de métricas.
6. Auditoria: regras pedagógicas LGPD/ECA Digital/privacidade/anti-stalking/diretrizes, pareceres, alertas, aceite e bloqueio. Mudanças invalidam parecer.

## Identidade
“Da descoberta à matrícula”. W de trajetórias conectadas; Sora e Source Sans 3 locais. Azul #16324F, petróleo #087F8C, açafrão #E9B44C, fundo #F4F7FA, branco e grafite #243447. Home assimétrica e painel com tabelas/gráficos legíveis. Um tema claro. Sem robôs, vidro ou gradientes genéricos.
Pacotes demonstrativos: Presença Educacional R$890/mês; Captação de Alunos R$1.690/mês; Matrículas e Retenção R$2.490/mês. Verba de mídia separada.
Instituições fictícias: Colégio Horizonte do Saber, Faculdade Nova Trilha, Instituto Impulso Profissional.

## Arquitetura
SPA React/TypeScript/Vite/Tailwind/Recharts; HashRouter; Context/useReducer; LocalStorage versionado por serviço. Entidades: instituição, lead comercial/aluno, copy, criativo, campanha com revisão, métricas por dia, auditoria vinculada à revisão. Fluxo: Home → Login → CRM → Copy → Mídia → Campanha → Auditoria → Ativação → simular resultados → CRM.
Receita atribuída simulada; ROI=(receita-investimento)/investimento; conversão=matrículas/leads; retenção=rematrículas/elegíveis. Zero denominador: sem base. Predição por regras explicáveis de interações, etapa e recência, sem modelo treinado. Retenção em dados agregados, não gestão escolar.
Sem backend, APIs reais, pagamento, autenticação real, exportação de vídeo ou tema alternativo.

## Etapas e skills
1. Contrato: PLAN, AGENTS, matriz (regras dos PDFs).
2. Base, identidade, Home, login, navegação (frontend-design, ui-ux-pro-max, vercel-react-best-practices).
3. CRM e persistência (vercel-react-best-practices, ui-ux-pro-max).
4. Copy e mídia (frontend-design, ui-ux-pro-max, vercel-react-best-practices).
5. Gestor e auditoria (vercel-react-best-practices, ui-ux-pro-max, webapp-testing).
6. Validação (webapp-testing, web-design-guidelines, frontend-design).
7. README, build, GitHub Pages, roteiro e evidências (webapp-testing).
Validar cada etapa antes de avançar e realizar commit organizado. Não publicar remotamente sem destino.

## Aceitação
Seis módulos integrados; nenhuma ação ficticiamente funcional; simulações visíveis; persistência após reload; filtros coerentes; auditoria bloqueia, correção libera e edição invalida; testes de domínio e fluxo E2E; layout 375/768/1024/1440; teclado, labels, foco, contraste, gráficos com resumo; build/typecheck/lint aprovados; estados vazio/erro/sucesso.
Entrega: repositório ou link, README com arquitetura/fórmulas/limitações/autoria real e roteiro de 9 minutos: proposta 1m30, CRM 2m, criação 2m, campanha/auditoria 2m, arquitetura/resultados 1m30. Ambos participam. Avaliação em 05/12/2026.
