import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PERFIL_PADRAO } from "@/lib/perfilCultural";

export const runtime = "nodejs";

// GET /api/perfil-cultural — devolve o perfil salvo (ou o perfil padrão da empresa)
export async function GET() {
  try {
    const p = await prisma.perfilCultural.findUnique({ where: { id: "empresa" } });
    if (p) {
      return NextResponse.json({
        nomeEmpresa: p.nomeEmpresa ?? "",
        descricao: p.descricao ?? "",
        valores: Array.isArray(p.valores) ? p.valores : [],
        pesoCultural: p.pesoCultural,
        ativo: p.ativo,
        salvo: true,
      });
    }
  } catch {
    // tabela ainda não criada: mostra o padrão
  }
  return NextResponse.json({ ...PERFIL_PADRAO, salvo: false });
}

// PUT /api/perfil-cultural — salva o perfil (cria se não existir)
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();

    const valores = Array.isArray(body.valores)
      ? body.valores
          .map((v: any) => ({
            nome: String(v?.nome ?? "").trim(),
            comoObservar: String(v?.comoObservar ?? "").trim(),
          }))
          .filter((v: any) => v.nome)
          .slice(0, 10)
      : [];

    let peso = Number(body.pesoCultural);
    if (!Number.isFinite(peso)) peso = 20;
    peso = Math.round(Math.min(40, Math.max(0, peso)));

    const dados = {
      nomeEmpresa: String(body.nomeEmpresa ?? "").trim() || null,
      descricao: String(body.descricao ?? "").trim() || null,
      valores,
      pesoCultural: peso,
      ativo: body.ativo !== false,
    };

    const perfil = await prisma.perfilCultural.upsert({
      where: { id: "empresa" },
      create: { id: "empresa", ...dados },
      update: dados,
    });

    return NextResponse.json({ ok: true, perfil });
  } catch (err: any) {
    const semTabela = /PerfilCultural|does not exist|relation/i.test(err?.message ?? "");
    return NextResponse.json(
      {
        erro: semTabela
          ? "A tabela do perfil cultural ainda não existe. Abra /api/setup uma vez e tente salvar de novo."
          : `Erro ao salvar: ${err?.message}`,
      },
      { status: 500 }
    );
  }
}
