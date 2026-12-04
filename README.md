# Wilker Digital Studio

Agência demonstrativa de marketing educacional com IA simulada, voltada a escolas, faculdades e cursos profissionalizantes. **Da descoberta à matrícula:** captação, conversão e retenção em seis módulos integrados.

Projeto acadêmico da disciplina Marketing Digital — UNI-CET, EC2026.2. Todos os nomes, preços, contas, leads e resultados são fictícios. Não há cobrança, publicação de anúncios, autenticação segura ou uso de API externa.

## Executar

Recomendado: Node.js 26 (versão usada na validação) e npm. Não é necessário arquivo `.env`.

```bash
npm ci
npm run dev
```

Abra o endereço indicado pelo Vite, normalmente `http://127.0.0.1:5173`. Na Home, escolha **Entrar no Studio → Entrar na demonstração**. Não há senha. Para preparar a apresentação, use **Restaurar demonstração** no menu interno e confirme. O reset apaga somente os dados deste MVP no navegador.

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

Para os testes de navegador:

```bash
npx playwright install chromium
npm run test:e2e
npm run test:pages
```

`test:pages` requer `npm run build` e verifica arquivos estáticos sob `/wilker-digital-studio/`, login, rotas hash e recarga. Os testes E2E iniciam e encerram o servidor automaticamente. No Windows, também é possível usar Edge instalado:

```powershell
$env:PLAYWRIGHT_EXECUTABLE_PATH='C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
npm run test:e2e
npm run test:pages
```

## Os seis módulos

| Módulo | O que demonstrar |
| --- | --- |
| Home e catálogo | Posicionamento, três pacotes e proposta que entra como lead comercial no CRM |
| CRM e inteligência | Filtros, funil editável, gráficos, campanhas, indicadores e recomendação acionável |
| Copy e story | Objetivo, público, oferta, gatilhos, prompt, texto editável e biblioteca |
| Estúdio de mídia | Copy vinculada, imagem/vídeo, 1:1/9:16, duração, storyboard e biblioteca |
| Campanhas | Orgânico/pago, conexões fictícias, peças, orçamento, ativação e simulação de resultados |
| Auditoria | Checklist, pareceres, correção, aceite, histórico e bloqueio de ativação |

O login demonstrativo complementa os seis módulos. Interface e conteúdo em português brasileiro; Sora e Source Sans 3 servidas localmente.

## Arquitetura e fluxo

React + TypeScript + Vite, Tailwind CSS, Recharts, React Router com hash e LocalStorage. Context/useReducer mantém um estado compartilhado; não há backend nem gerenciador de estado adicional. O CRM é carregado sob demanda, separando os gráficos da Home.

```text
Home → lead comercial → CRM
CRM → Copy → Mídia → Campanha → Auditoria → Ativação simulada
                                      ↓                 ↓
                               Correção/revisão    Simular resultados → CRM
```

- `src/domain.ts`: entidades e dados fictícios; métricas e score.
- `src/store.tsx` e `src/validation.ts`: persistência versionada e validação da leitura.
- `src/generation.ts`: motor de templates.
- `src/campaignRules.ts`: regras de auditoria, ativação, revisão, conexão e simulação.
- Componentes por módulo: interface e ações; `src/ui.tsx` contém os elementos visuais compartilhados.

Entidades se relacionam por IDs: instituição, lead, copy, criativo, campanha, métrica e auditoria. Uma copy salva é uma versão imutável; editar a biblioteca cria outra versão. O gestor escolhe a versão e o criativo correspondente. Salvar uma edição de campanha incrementa sua revisão, invalida o parecer anterior e pausa uma campanha ativa. Aceitar responsabilidade **não** contorna uma reprovação.

## Fórmulas e simulações

- Conversão: matriculados / leads da coorte captada no período.
- Período: dias civis locais, incluindo hoje (7 ou 30), até o instante da consulta. Gráficos e indicadores usam a mesma janela; registros futuros ficam fora.
- Receita atribuída: uma mensalidade fictícia da instituição por matrícula, não receita real.
- ROI demonstrativo: (receita atribuída − investimento) / investimento × 100. Não representa lucro líquido.
- Custo por matrícula: investimento / matrículas.
- Retenção: soma de rematrículas / soma de elegíveis das coortes fictícias no período.
- Divisores iguais a zero exibem **Sem base**.
- Score de intenção: 15 + 8 por interação + 20 por avanço de etapa − 20 se o último contato ocorreu há mais de sete dias; limitado a 5–95 para leads abertos. Matriculados recebem 100. A projeção soma os scores / 100 dos leads abertos. Não é probabilidade calibrada nem modelo treinado.
- Engajamento fictício abaixo de 70 gera um sinal de atenção à retenção.
- Cada clique em **Simular resultados** acrescenta 3 leads, sendo 1 matriculado, e até R$ 75 de investimento em campanhas pagas, sem ultrapassar o orçamento. Orgânicas têm investimento de mídia zero. Não simula rematrículas automaticamente.

Copy varia por formulário e template. O prompt aparece como direção criativa; não é interpretado por LLM. Vídeos são storyboards temporizados, sem exportação. Conexões não solicitam credenciais. Auditoria usa declarações e regras pedagógicas locais, inclusive uma regra de vídeo 9:16 para TikTok e direcionamento a responsáveis no caso escolar. Não representa aplicação integral da legislação ou das políticas das plataformas, nem parecer jurídico.

## Armazenamento e limites

Campanhas com leads ou métricas mantêm instituição, canal e tipo de tráfego fixos para preservar a atribuição histórica. Para mudar esses campos, crie outra campanha. Ao mudar o contexto da copy, gere o texto novamente antes de salvar; versões já salvas permanecem intactas.

Chave de dados: `wilker-studio:v1`; sessão demonstrativa: `wilker-session`. A gravação ocorre antes de anunciar sucesso. Dados corrompidos são preservados e o app oferece restauração explícita. Em falha de quota, a alteração não é aplicada. Use uma aba durante a demonstração: não há sincronização entre abas/dispositivos nem colaboração simultânea. Os dados do localhost não são compartilhados com o GitHub Pages.

Formulários de criação não salvos permanecem apenas na tela atual; salve antes de mudar de módulo. Copy e mídia avisam ao fechar/recarregar com resultado não salvo. A aplicação não é um sistema de gestão escolar e não deve receber dados pessoais reais.

## GitHub Pages

O build usa caminhos relativos (`base: './'`) e HashRouter, compatíveis com uma subpasta de repositório. O workflow `.github/workflows/pages.yml` testa, compila e publica somente `dist`; os PDFs e skills do repositório não são incluídos no site.

1. O remoto `origin` está configurado para [a-wilker/wilker-digital-studio](https://github.com/a-wilker/wilker-digital-studio). Após revisar a entrega, envie com `git push -u origin main`.
2. Em **Settings → Pages → Build and deployment → Source**, selecione **GitHub Actions**.
3. Execute **Validar e publicar no GitHub Pages** em Actions, ou faça push em `main` após habilitar Pages.
4. Consulte a URL no resultado do job. Nenhum domínio ou serviço pago é necessário para esta configuração em repositório público.

Verificado em 04/12/2026: repositório público existente, sem branches/commits remotos e com `has_pages: false`. O vínculo local foi configurado e confirmado com `git ls-remote origin`. Nenhum push ou deploy foi executado nesta auditoria. URL prevista após publicar: `https://a-wilker.github.io/wilker-digital-studio/`. A validação local em subpasta passou; a execução real do workflow ainda depende do envio e da habilitação do Pages. Workflow baseado na [documentação oficial do Vite](https://vite.dev/guide/static-deploy#github-pages) e nas [orientações do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Avaliação e apresentação

- [Plano aprovado](PLAN.md)
- [Contrato para agentes](AGENTS.md)
- [Matriz das duas rubricas](docs/MATRIZ-AVALIACAO.md)
- [Auditoria final: requisitos, evidências, correções e pendências](docs/AUDITORIA-FINAL.md)
- [Roteiro de 9 minutos](docs/ROTEIRO.md)
- [Registro de validação](docs/VALIDACAO.md)
- [Evidência visual](docs/evidencias/revisao-visual.png)

### Participação da dupla

Preencher os nomes e a contribuição **real** antes de enviar ao professor. Não atribuir a alguém trabalho que não realizou.

| Integrante | Nome | Contribuição real | Parte sugerida no pitch |
| --- | --- | --- | --- |
| 1 | A preencher pela dupla | A preencher pela dupla | Posicionamento, Home e CRM |
| 2 | A preencher pela dupla | A preencher pela dupla | Criação, campanhas e auditoria |

Implementação assistida por Codex. Skills aplicadas: frontend-design, ui-ux-pro-max, vercel-react-best-practices, web-design-guidelines e webapp-testing. Os testes Playwright foram adaptados para TypeScript, disponível no projeto; o runtime Python não tinha o pacote instalado.
