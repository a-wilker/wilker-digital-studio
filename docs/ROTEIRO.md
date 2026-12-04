# Demonstração da dupla — 9 minutos

## Preparação

Executar `npm ci`, `npm run build` e `npm run preview` antes da apresentação. Abrir o endereço indicado. Usar uma aba, restaurar a demonstração e verificar o zoom em 100%. Não inserir dados pessoais reais. O aplicativo funciona localmente sem APIs externas depois de instalado e servido. Manter o README acessível para explicar a arquitetura.

## Integrante 1 — 0:00 a 3:30

**0:00–1:30 · Proposta comercial.** Apresentar a Wilker: marketing educacional da descoberta à matrícula. Mostrar os três pacotes e explicar que a verba de mídia é separada. Solicitar uma proposta fictícia e entrar na demonstração.

**1:30–3:30 · Decisão orientada por dados.** Mostrar leads, matrículas, conversão, investimento e ROI. Explicar que os valores vêm dos mesmos registros das tabelas. Alterar uma etapa do funil. Mostrar a oportunidade comercial criada na Home, separada dos leads de alunos. Filtrar uma instituição e mostrar score, projeção e retenção. Clicar em “Criar campanha com esta recomendação”.

Frase de transição: “A análise indica uma oportunidade; agora vamos transformá-la em campanha.”

## Integrante 2 — 3:30 a 7:30

**3:30–5:30 · Criação integrada.** Usar o título “Matrículas — demonstração da dupla”. Selecionar roteiro para Reels, oferta de visita guiada e público adequado. Criar, revisar e salvar a copy. Criar mídia com ela; selecionar vídeo 9:16 de 15 segundos, gerar prévia, reproduzir brevemente, pausar e salvar. Clicar em “Usar em campanha”. Explicar que a geração é local e o vídeo é storyboard.

**5:30–7:30 · Controle e responsabilidade.** Salvar como campanha paga Meta, orçamento R$ 300. A ativação estará bloqueada. Ir à auditoria; marcar somente aceite e executar: parecer desfavorável. Demonstrar que o aceite não libera. Corrigir as declarações do exemplo fictício, executar novamente e obter parecer favorável. Voltar ao gestor e ativar. Simular um ciclo: 3 leads e 1 matrícula, sem anúncio real publicado.

Não apresentar o preenchimento das caixas como prova legal: são declarações didáticas que dependem de verificação em uma operação real.

## Ambos — 7:30 a 9:00

Voltar ao CRM e filtrar a campanha recém-criada. Mostrar os resultados. Explicar React/TypeScript/Vite, Tailwind, Recharts, estado central e LocalStorage. Mostrar que não há backend, custos de API ou credenciais reais. Se houver tempo, editar o nome da campanha e salvar para comprovar que o parecer fica desatualizado e a campanha é pausada.

Encerrar com o link/repositório efetivamente entregue e a contribuição real de cada integrante. A apresentação deve ser ensaiada pela dupla; este roteiro não substitui o ensaio.

## Perguntas prováveis

- **Onde está a IA?** Simulação estruturada autorizada pelo guia: templates condicionados aos campos e score explicável. Não há LLM ou modelo treinado.
- **Como os módulos se integram?** IDs relacionam instituição, copy, mídia, campanha, auditoria e métricas no mesmo estado.
- **Por que LocalStorage?** Persistência simples autorizada para MVP. Não fornece segurança, sincronização ou escala de um backend.
- **O que impede uma campanha irregular?** A função de ativação verifica configuração, conexão, regras, parecer favorável da revisão atual e aceite.
- **O ROI é real?** Não; receita e investimento são fictícios e a fórmula está exposta. Não é lucro líquido.
- **O que falta para produção?** Autenticação e autorização reais, backend, integração segura com plataformas, validação legal e tratamento real de dados. Fora do escopo desta entrega.
