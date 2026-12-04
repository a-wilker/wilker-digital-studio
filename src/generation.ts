import type { Copy } from "./domain";
export function buildPrompt(c: Copy, institution: string) {
  return `Crie ${c.type.toLowerCase()} para ${institution}. Curso: ${c.course}. Objetivo: ${c.objective}. Público: ${c.audience}. Gatilho: ${c.trigger}. Oferta: ${c.offer || "conhecer a formação"}. Preço: ${c.price || "consultar"}. Condições: ${c.conditions || "consultar a instituição"}. Garantia: ${c.guarantee || "sem promessa de resultados"}. Linguagem educacional clara, sem promessas enganosas.`;
}
export function generateCopy(c: Copy, institution: string) {
  const opening =
    c.audience === "Responsáveis"
      ? `O próximo capítulo de quem você ama merece uma escolha consciente.`
      : `Seu próximo capítulo começa com conhecimento.`;
  const persuasion: Record<string, string> = {
    Autoridade:
      "Conheça a proposta pedagógica e converse com a equipe docente.",
    "Prova social":
      "Pergunte à instituição por relatos autorizados de quem já estudou aqui.",
    Urgência: "Consulte o prazo real de inscrição antes de decidir.",
    Escassez: "Consulte a disponibilidade atual de vagas na turma.",
    Nenhum: "Encontre uma formação alinhada aos seus objetivos.",
  };
  const cta =
    c.objective === "Conversão"
      ? "Solicite informações sobre a matrícula."
      : c.objective === "Engajamento"
        ? "Qual habilidade você deseja desenvolver? Compartilhe com nossa equipe."
        : "Conheça a formação e saiba mais.";
  const body = `${c.course} em ${institution}. ${c.offer}. ${persuasion[c.trigger] || persuasion.Nenhum}`;
  const terms = `Preço: ${c.price || "sob consulta"}. Condições: ${c.conditions || "consulte a instituição"}. Garantia: ${c.guarantee || "sem garantia de resultado profissional"}.`;
  const direction = `Direção criativa fornecida: ${c.prompt}`;
  if (c.type === "Roteiro para Reels")
    return `Cena 1 · Abertura\n${opening}\n\nCena 2 · Formação\n${body}\n\nCena 3 · Convite\n${cta}\n\nInformações na tela\n${terms}\n\n${direction}`;
  if (c.type === "Post orgânico")
    return `${opening}\n\n${body}\n\n${cta}\n\n${terms}\n\n#Educação #Formação #NovosCaminhos\n\n${direction}`;
  return `${opening}\n\n${body}\n\n${terms}\n\n${cta}\n\n${direction}`;
}
