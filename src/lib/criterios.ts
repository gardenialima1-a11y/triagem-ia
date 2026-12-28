// Nomes amigáveis para os critérios de score que a IA devolve
// (usado na tela do candidato e no PDF).
const NOMES_CRITERIOS: Record<string, string> = {
  experienciaFuncao: "Experiência na função",
  conhecimentoTecnico: "Conhecimento técnico",
  competenciasComportamentais: "Competências comportamentais",
  experienciaSegmento: "Experiência no segmento",
  formacao: "Formação",
  ferramentasSistemas: "Ferramentas e sistemas",
  certificacoes: "Certificações e cursos",
};

export function nomeCriterio(c: string) {
  return NOMES_CRITERIOS[c] || c;
}
