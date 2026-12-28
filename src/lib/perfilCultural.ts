// ==========================================================
// PERFIL CULTURAL DA EMPRESA
// O RH cadastra uma vez (tela "Perfil cultural"). A IA usa esse
// perfil em toda análise de currículo para avaliar o fit cultural.
// ==========================================================

import { prisma } from "@/lib/prisma";

export type ValorCultural = {
  nome: string;          // ex.: "Assiduidade"
  comoObservar: string;  // o que conta como evidência no currículo
};

export type PerfilCulturalDados = {
  nomeEmpresa: string;
  descricao: string;
  valores: ValorCultural[];
  pesoCultural: number; // 0 a 40 (% do score final)
  ativo: boolean;
};

// Perfil cultural da Gosto Mineiro, definido pelo RH (dez/2026).
// Vale automaticamente enquanto o RH não salvar outro na tela "Perfil cultural".
export const PERFIL_PADRAO: PerfilCulturalDados = {
  nomeEmpresa: "Gosto Mineiro",
  descricao:
    "Indústria de alimentos, empresa familiar e tradicional. Ritmo de trabalho bem puxado, com muitas cobranças e mudanças de prioridade de última hora. Os donos são presentes, falam diretamente com qualquer pessoa da empresa, cobram de forma dura e direta e esperam retorno rápido. Muitos processos ainda não são formalizados. Dá certo aqui quem é presente, se antecipa aos problemas, resolve e mantém os donos sempre informados.",
  valores: [
    {
      nome: "Presença e assiduidade",
      comoObservar:
        "Permanência longa nos empregos anteriores; experiência em funções com escala, turno ou horário rígido (produção, logística, varejo); reconhecimentos por presença. Não use atestados, saúde ou vida pessoal como critério.",
    },
    {
      nome: "Comprometimento e disponibilidade",
      comoObservar:
        "Promoções internas e aumento de responsabilidade na mesma empresa; atuação em picos de demanda, plantões, escalas ou operações que exigem flexibilidade de horário; entregas citadas com resultados.",
    },
    {
      nome: "Resistência à pressão",
      comoObservar:
        "Experiência com metas agressivas, prazos curtos, alto volume e cobrança direta da liderança; vivência em indústria, varejo, operações ou ambientes onde as prioridades mudam com frequência.",
    },
    {
      nome: "Proatividade com transparência",
      comoObservar:
        "Antecipa problemas e mantém a liderança informada: reporte direto a sócios, donos ou diretoria; elaboração de relatórios, indicadores ou acompanhamentos para a gestão; iniciativas próprias descritas junto com o resultado comunicado. Atenção: resolver tudo sozinho sem envolver a liderança NÃO é o perfil daqui.",
    },
    {
      nome: "Honestidade",
      comoObservar:
        "Funções de confiança (caixa, estoque, compras, valores, acesso a informações sigilosas); histórico coerente e verificável. Valor inegociável: na maioria dos currículos não há evidência direta, então investigue sempre na entrevista e com referências.",
    },
    {
      nome: "Adaptação a empresa familiar",
      comoObservar:
        "Experiência em empresas familiares ou de médio porte, com donos presentes e processos pouco estruturados; histórico de ajudar a organizar ou implantar processos sem esperar que tudo venha pronto.",
    },
  ],
  pesoCultural: 40,
  ativo: true,
};

// Lê o perfil salvo. Se o RH ainda não salvou nenhum (ou se a tabela
// ainda não existe), usa o PERFIL_PADRAO acima — o fit cultural
// funciona desde o primeiro dia, sem precisar configurar nada.
export async function lerPerfilCultural(): Promise<PerfilCulturalDados> {
  try {
    const p = await prisma.perfilCultural.findUnique({ where: { id: "empresa" } });
    if (!p) return PERFIL_PADRAO;
    return {
      nomeEmpresa: p.nomeEmpresa ?? "",
      descricao: p.descricao ?? "",
      valores: Array.isArray(p.valores) ? (p.valores as ValorCultural[]) : [],
      pesoCultural: p.pesoCultural,
      ativo: p.ativo,
    };
  } catch (err: any) {
    console.warn("[perfil cultural] usando o perfil padrão:", err?.message);
    return PERFIL_PADRAO;
  }
}

// Só usa o perfil na análise se estiver ativo e tiver pelo menos um valor.
export function perfilValido(p: PerfilCulturalDados | null): p is PerfilCulturalDados {
  return !!p && p.ativo && p.valores.filter((v) => v.nome?.trim()).length > 0;
}
