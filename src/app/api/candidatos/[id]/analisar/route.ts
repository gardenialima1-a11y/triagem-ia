import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { chamarIAJson, promptAnalisarCurriculo } from "@/lib/ai";
import {
  calcularScoreFinal,
  statusSugerido,
  PESOS_PADRAO,
  combinarComFitCultural,
  mediaFitCultural,
} from "@/lib/scoring";
import { lerPerfilCultural, perfilValido } from "@/lib/perfilCultural";

export const runtime = "nodejs";
export const maxDuration = 60;

// POST /api/candidatos/[id]/analisar
export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const candidato = await prisma.candidato.findUnique({
    where: { id: params.id },
    include: { vaga: true },
  });

  if (!candidato) {
    return NextResponse.json({ erro: "Candidato não encontrado." }, { status: 404 });
  }

  if (!candidato.vaga.matrizCompetencias) {
    return NextResponse.json(
      { erro: "Analise a vaga com IA antes de analisar os currículos." },
      { status: 400 }
    );
  }

  const pesos = (candidato.vaga.pesosAprovados as any) ?? PESOS_PADRAO;

  // Perfil cultural da empresa (se o RH cadastrou e deixou ativo)
  const perfil = await lerPerfilCultural();
  const perfilAtivo = perfilValido(perfil) ? perfil : null;

  try {
    const { system, prompt } = promptAnalisarCurriculo(
      candidato.textoBruto,
      candidato.vaga.matrizCompetencias,
      pesos,
      perfilAtivo
    );

    // Cada modelo tem até 24s; se travar, passa para o próximo
    // (assim cabem 2 tentativas antes do limite de 60s do Vercel)
    const analise = await chamarIAJson<any>({
      system,
      prompt,
      maxTokens: 20000,
      limitePorTentativaMs: 24000,
    });
    // 1) aderência à vaga (competências), com os pesos aprovados pelo RH
    const scoreVaga = calcularScoreFinal(analise.scores, pesos);

    // 2) fit cultural (só quando há perfil ativo e a IA devolveu a avaliação)
    const scoreCultural = perfilAtivo ? mediaFitCultural(analise.fitCultural) : null;
    const pesoCulturalAplicado = scoreCultural !== null && perfilAtivo ? perfilAtivo.pesoCultural : 0;

    // 3) score final = vaga + cultura, conforme o peso definido no perfil
    const scoreFinal = combinarComFitCultural(scoreVaga, scoreCultural, pesoCulturalAplicado);

    analise.scoreVaga = scoreVaga;
    analise.scoreCultural = scoreCultural;
    analise.pesoCulturalAplicado = pesoCulturalAplicado;
    if (!perfilAtivo) delete analise.fitCultural;

    const atualizado = await prisma.candidato.update({
      where: { id: params.id },
      data: {
        dadosExtraidos: {
          dadosPessoais: analise.dadosPessoais,
          formacao: analise.formacao,
          experiencias: analise.experiencias,
        },
        analise,
        perguntasEntrevista: [
          ...(analise.perguntasEntrevistaPersonalizadas ?? []),
          ...(analise.fitCultural?.perguntasCulturais ?? []),
        ],
        scoreGeral: scoreFinal,
        statusRH: statusSugerido(scoreFinal),
        status: "analisado",
      },
    });

    return NextResponse.json(atualizado);
  } catch (err: any) {
    await prisma.candidato.update({
      where: { id: params.id },
      data: {
        status: "erro",
        analise: { erroProcessamento: err.message },
      },
    });
    return NextResponse.json(
      { erro: `Erro ao analisar currículo: ${err.message}` },
      { status: 500 }
    );
  }
}
