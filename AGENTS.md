# Wilker Digital Studio

## Objetivo e fontes
MVP acadêmico de agência de marketing educacional para escolas, faculdades e cursos profissionalizantes. Seguir PLAN.md e os dois PDFs em docs. Atender às duas rubricas sem somar suas notas. Preservar seis módulos integrados e login demonstrativo.

## Escopo e tecnologia
React, TypeScript estrito, Vite, Tailwind CSS, Recharts e LocalStorage versionado. React Router com hash para GitHub Pages. Estado central simples; componentes separados de regras e persistência. Não adicionar backend, pagamentos, APIs pagas, portal de clientes ou gestão escolar. Não instalar dependências sem necessidade concreta.

## Identidade e conteúdo
Português brasileiro; Intl para datas, números e moeda. Marca educacional orientada por dados, conceito “Da descoberta à matrícula”. Azul #16324F, petróleo #087F8C, açafrão #E9B44C, fundo #F4F7FA e grafite #243447. Sora nos títulos, Source Sans 3 nos textos. Tema claro, monograma W com trajetórias conectadas. Evitar efeitos decorativos genéricos. Acessibilidade, foco visível e redução de movimento obrigatórios.

## Regras invariantes
- Dados exclusivamente fictícios. Identificar login, geração, conexões, métricas e análise preditiva simulados.
- Uma fonte de dados compartilhada; relacionar instituições, leads, copy, criativos, campanhas e auditorias por IDs.
- Não ativar sem configuração completa, conexão e parecer favorável atualizado com aceite registrado.
- Aceite nunca contorna reprovação. Mudanças relevantes invalidam parecer e pausam campanha ativa.
- Não gerar métricas automaticamente ao ativar. Simulação de resultados é uma ação explícita.
- LocalStorage com validação, versão e tratamento de falhas. Não anunciar salvamento quando falhar nem sobrescrever dados corrompidos silenciosamente.
- Restauração da demonstração exige confirmação. Não armazenar segredos.

## Processo
Etapas sequenciais, sem ampliação de escopo. Usar frontend-design e ui-ux-pro-max para UI; vercel-react-best-practices apenas nas regras aplicáveis a React/Vite; web-design-guidelines para revisão; webapp-testing para Playwright. Não há autorização para delegação a subagentes.
Executar typecheck, build, lint, testes relevantes e verificação visual das telas alteradas antes de cada commit de implementação. Não declarar validado um teste não executado. Registrar limitações. Commits pequenos por entrega. Atualizar README, evidências e matriz de requisitos. Preparar GitHub Pages sem publicar sem destino definido.
