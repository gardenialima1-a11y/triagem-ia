// ==========================================================
// RELATÓRIO EM PDF — CANDIDATO INDIVIDUAL
// Usa @react-pdf/renderer (gera o PDF direto no servidor,
// sem precisar de navegador headless — funciona bem na Vercel).
// Os gráficos são barras desenhadas com blocos (View), então
// não dependem de nenhuma biblioteca de gráfico extra.
// ==========================================================

import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { nomeCriterio } from "@/lib/criterios";

// ---------- cores ----------
const COR = {
  texto: "#1f2937",
  suave: "#6b7280",
  claro: "#9ca3af",
  linha: "#e5e7eb",
  fundo: "#f9fafb",
  trilho: "#eef0f4",
  marca: "#3358e0",
  marcaEscura: "#1e379e",
  marcaFundo: "#eef3ff",
  verde: "#16a34a",
  verdeFundo: "#dcfce7",
  amarelo: "#d97706",
  amareloFundo: "#fef3c7",
  vermelho: "#dc2626",
  vermelhoFundo: "#fee2e2",
  cinzaFundo: "#f3f4f6",
};

function corDaNota(n: number | null | undefined) {
  if (n === null || n === undefined) return COR.claro;
  if (n >= 75) return COR.verde;
  if (n >= 60) return COR.amarelo;
  return COR.vermelho;
}

function faixa(n: number | null | undefined) {
  if (n === null || n === undefined) return "—";
  if (n >= 90) return "Muito alta";
  if (n >= 75) return "Alta";
  if (n >= 60) return "Média";
  return "Baixa";
}

const styles = StyleSheet.create({
  page: { paddingTop: 28, paddingBottom: 56, paddingHorizontal: 0, fontSize: 10, fontFamily: "Helvetica", color: COR.texto },
  faixaTopo: { marginTop: -28, backgroundColor: COR.marcaEscura, paddingHorizontal: 32, paddingTop: 22, paddingBottom: 18 },
  brand: { fontSize: 8, color: "#c7d2fe", letterSpacing: 1.2, marginBottom: 6 },
  nome: { fontSize: 20, fontFamily: "Helvetica-Bold", color: "#ffffff", marginBottom: 3 },
  vagaTexto: { fontSize: 10, color: "#dbe4ff" },
  corpo: { paddingHorizontal: 32 },

  cards: { flexDirection: "row", marginTop: 16, marginBottom: 4 },
  card: { flex: 1, borderWidth: 1, borderColor: COR.linha, borderRadius: 6, padding: 10, marginRight: 8 },
  cardUltimo: { marginRight: 0 },
  cardDestaque: { backgroundColor: COR.marcaFundo, borderColor: "#c7d2fe" },
  cardRotulo: { fontSize: 8, color: COR.suave, marginBottom: 4 },
  cardNumero: { fontSize: 22, fontFamily: "Helvetica-Bold" },
  cardSub: { fontSize: 8, color: COR.claro, marginTop: 2 },
  formula: { fontSize: 8, color: COR.suave, marginTop: 4 },

  secao: { marginTop: 16 },
  secaoTitulo: { fontSize: 12, fontFamily: "Helvetica-Bold", marginBottom: 8, color: "#111827" },
  secaoNota: { fontSize: 8.5, color: COR.suave, marginTop: -4, marginBottom: 8 },
  paragrafo: { fontSize: 10, lineHeight: 1.5, color: "#374151" },

  barraLinha: { marginBottom: 7 },
  barraTopo: { flexDirection: "row", justifyContent: "space-between", marginBottom: 2 },
  barraRotulo: { fontSize: 9.5, color: COR.texto },
  barraValor: { fontSize: 9.5, fontFamily: "Helvetica-Bold" },
  trilho: { height: 7, backgroundColor: COR.trilho, borderRadius: 4 },
  preenchido: { height: 7, borderRadius: 4 },
  barraDetalhe: { fontSize: 8, color: COR.claro, marginTop: 2, lineHeight: 1.3 },

  selo: { fontSize: 7.5, fontFamily: "Helvetica-Bold", paddingVertical: 2, paddingHorizontal: 5, borderRadius: 3, marginRight: 6 },

  duasColunas: { flexDirection: "row" },
  coluna: { flex: 1, marginRight: 12 },
  colunaUltima: { marginRight: 0 },
  bullet: { flexDirection: "row", marginBottom: 4 },
  bulletMarker: { width: 12, fontSize: 10 },
  bulletTexto: { flex: 1, fontSize: 9.5, color: "#374151", lineHeight: 1.4 },

  requisitoLinha: { flexDirection: "row", alignItems: "flex-start", marginBottom: 6, paddingBottom: 5, borderBottomWidth: 1, borderColor: "#f3f4f6" },
  requisitoTexto: { flex: 1 },
  requisitoTitulo: { fontSize: 9.5 },
  requisitoEvidencia: { fontSize: 8, color: COR.claro, fontStyle: "italic", marginTop: 1 },

  caixa: { backgroundColor: COR.fundo, borderRadius: 6, padding: 10 },

  footer: {
    position: "absolute",
    bottom: 22,
    left: 32,
    right: 32,
    fontSize: 7.5,
    color: COR.claro,
    textAlign: "center",
    borderTopWidth: 1,
    borderColor: COR.linha,
    paddingTop: 7,
  },
});

// ---------- peças ----------
function Barra({ rotulo, valor, detalhe, sufixo, neutra }: { rotulo: string; valor: number; detalhe?: string; sufixo?: string; neutra?: boolean }) {
  const v = Math.max(0, Math.min(100, Number(valor) || 0));
  const cor = neutra ? COR.claro : corDaNota(v);
  return (
    <View style={styles.barraLinha} wrap={false}>
      <View style={styles.barraTopo}>
        <Text style={styles.barraRotulo}>{rotulo}{sufixo ? <Text style={{ color: COR.claro }}>{sufixo}</Text> : null}</Text>
        <Text style={[styles.barraValor, { color: cor }]}>{v}</Text>
      </View>
      <View style={styles.trilho}>
        <View style={[styles.preenchido, { width: `${v}%`, backgroundColor: cor }]} />
      </View>
      {detalhe ? <Text style={styles.barraDetalhe}>{detalhe}</Text> : null}
    </View>
  );
}

function Selo({ status }: { status: string }) {
  const mapa: Record<string, { t: string; c: string; f: string }> = {
    atendido: { t: "ATENDIDO", c: COR.verde, f: COR.verdeFundo },
    evidenciado: { t: "EVIDENCIADO", c: COR.verde, f: COR.verdeFundo },
    parcial: { t: "PARCIAL", c: COR.amarelo, f: COR.amareloFundo },
    nao_identificado: { t: "SEM EVIDÊNCIA", c: COR.suave, f: COR.cinzaFundo },
  };
  const s = mapa[status] || mapa.nao_identificado;
  return <Text style={[styles.selo, { color: s.c, backgroundColor: s.f }]}>{s.t}</Text>;
}

function CardScore({ rotulo, valor, sub, destaque, ultimo }: { rotulo: string; valor: any; sub?: string; destaque?: boolean; ultimo?: boolean }) {
  const n = typeof valor === "number" ? valor : null;
  return (
    <View style={[styles.card, destaque ? styles.cardDestaque : {}, ultimo ? styles.cardUltimo : {}]}>
      <Text style={styles.cardRotulo}>{rotulo}</Text>
      <Text style={[styles.cardNumero, { color: destaque ? COR.marca : corDaNota(n) }]}>{valor ?? "—"}</Text>
      {sub ? <Text style={styles.cardSub}>{sub}</Text> : null}
    </View>
  );
}

function Lista({ itens, marcador, cor }: { itens: string[]; marcador: string | ((i: number) => string); cor?: string }) {
  return (
    <>
      {itens.map((p, i) => (
        <View key={i} style={styles.bullet}>
          <Text style={[styles.bulletMarker, cor ? { color: cor } : {}]}>
            {typeof marcador === "function" ? marcador(i) : marcador}
          </Text>
          <Text style={styles.bulletTexto}>{p}</Text>
        </View>
      ))}
    </>
  );
}

// ---------- documento ----------
export function CandidatoDocument({ candidato, vaga }: { candidato: any; vaga: any }) {
  const a = candidato.analise || {};
  const nome = a.dadosPessoais?.nome || candidato.nomeArquivo;
  const dataGeracao = new Date().toLocaleDateString("pt-BR");
  const contato = [a.dadosPessoais?.cidade, a.dadosPessoais?.telefone, a.dadosPessoais?.email]
    .filter(Boolean)
    .join("   ·   ");

  const temCultura = a.scoreCultural !== undefined && a.scoreCultural !== null;
  const pesoCultura = a.pesoCulturalAplicado ?? 0;
  const statusRH = candidato.statusRH ? candidato.statusRH.replace("_", " ") : "não definido";
  const composicao: any[] = Array.isArray(a.composicaoScore)
    ? [...a.composicaoScore].sort((x: any, y: any) => (Number(y.peso) || 0) - (Number(x.peso) || 0))
    : [];
  const valoresCulturais: any[] = Array.isArray(a.fitCultural?.valores) ? a.fitCultural.valores : [];
  const perguntasTecnicas: string[] = a.perguntasEntrevistaPersonalizadas || [];
  const perguntasCulturais: string[] = a.fitCultural?.perguntasCulturais || [];

  return (
    <Document title={`Relatorio - ${nome}`}>
      <Page size="A4" style={styles.page}>
        {/* Cabeçalho */}
        <View style={styles.faixaTopo}>
          <Text style={styles.brand}>TRIAGEM IA  ·  RELATÓRIO DE ANÁLISE DE CURRÍCULO</Text>
          <Text style={styles.nome}>{nome}</Text>
          <Text style={styles.vagaTexto}>
            Vaga: {vaga?.titulo || "—"}
            {vaga?.area ? `  ·  ${vaga.area}` : ""}
            {contato ? `\n${contato}` : ""}
          </Text>
        </View>

        <View style={styles.corpo}>
          {/* Placar */}
          <View style={styles.cards}>
            <CardScore
              rotulo="SCORE FINAL"
              valor={candidato.scoreGeral}
              sub={`Aderência ${faixa(candidato.scoreGeral).toLowerCase()}`}
              destaque
            />
            <CardScore
              rotulo="ADERÊNCIA À VAGA"
              valor={temCultura ? a.scoreVaga : candidato.scoreGeral}
              sub={temCultura ? `peso ${100 - pesoCultura}%` : "competências do cargo"}
            />
            {temCultura && (
              <CardScore rotulo="FIT CULTURAL" valor={a.scoreCultural} sub={`peso ${pesoCultura}%`} />
            )}
            <CardScore rotulo="DECISÃO DO RH" valor={statusRH.charAt(0).toUpperCase() + statusRH.slice(1)} ultimo />
          </View>
          {temCultura && (
            <Text style={styles.formula}>
              Score final = {100 - pesoCultura}% aderência à vaga ({a.scoreVaga}) + {pesoCultura}% fit cultural ({a.scoreCultural}) = {candidato.scoreGeral}
            </Text>
          )}

          {/* Resumo */}
          {a.resumoExecutivo ? (
            <View style={styles.secao}>
              <Text style={styles.secaoTitulo}>Resumo executivo</Text>
              <Text style={styles.paragrafo}>{a.resumoExecutivo}</Text>
            </View>
          ) : null}

          {/* Gráfico: aderência por critério */}
          {composicao.length > 0 && (
            <View style={styles.secao} wrap={false}>
              <Text style={styles.secaoTitulo}>Aderência à vaga por critério</Text>
              <Text style={styles.secaoNota}>Nota de 0 a 100 em cada critério. Entre parênteses, o peso aprovado pelo RH.</Text>
              {composicao.map((c: any, i: number) => (
                <Barra
                  key={i}
                  rotulo={nomeCriterio(c.criterio)}
                  sufixo={c.peso ? `  (peso ${c.peso})` : ""}
                  valor={c.nota}
                  detalhe={c.justificativa}
                />
              ))}
            </View>
          )}

          {/* Gráfico: fit cultural */}
          {valoresCulturais.length > 0 && (
            <View style={styles.secao} wrap={false}>
              <Text style={styles.secaoTitulo}>Fit cultural por valor da empresa</Text>
              <Text style={styles.secaoNota}>Barras cinzas: o currículo não traz informação sobre o valor. A nota fica neutra (50) e o tema vai para o roteiro da entrevista.</Text>
              {a.fitCultural?.resumo ? (
                <Text style={[styles.secaoNota, { marginTop: 0 }]}>{a.fitCultural.resumo}</Text>
              ) : null}
              {valoresCulturais.map((v: any, i: number) => (
                <Barra
                  key={i}
                  rotulo={v.valor}
                  sufixo={v.status === "nao_identificado" ? "  (sem evidência no currículo)" : v.status === "parcial" ? "  (evidência parcial)" : ""}
                  valor={v.nota}
                  neutra={v.status === "nao_identificado"}
                  detalhe={v.evidencia ? `"${v.evidencia}"` : "Nota neutra: investigar na entrevista."}
                />
              ))}
            </View>
          )}

          {/* Pontos fortes x gaps */}
          {(a.pontosFortesPrincipais?.length > 0 || a.gaps?.length > 0) && (
            <View style={[styles.secao, styles.duasColunas]} wrap={false}>
              <View style={styles.coluna}>
                <Text style={styles.secaoTitulo}>Pontos fortes</Text>
                <Lista itens={a.pontosFortesPrincipais || []} marcador="+" cor={COR.verde} />
              </View>
              <View style={[styles.coluna, styles.colunaUltima]}>
                <Text style={styles.secaoTitulo}>Gaps / pontos a validar</Text>
                <Lista itens={a.gaps || []} marcador="•" cor={COR.amarelo} />
              </View>
            </View>
          )}

          {/* Requisitos */}
          {a.requisitosAtendidos?.length > 0 && (
            <View style={styles.secao}>
              <Text style={styles.secaoTitulo}>Requisitos da vaga</Text>
              {a.requisitosAtendidos.map((r: any, i: number) => (
                <View key={i} style={styles.requisitoLinha} wrap={false}>
                  <Selo status={r.status} />
                  <View style={styles.requisitoTexto}>
                    <Text style={styles.requisitoTitulo}>{r.requisito}</Text>
                    {r.evidencia ? <Text style={styles.requisitoEvidencia}>"{r.evidencia}"</Text> : null}
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Senioridade e trajetória */}
          {(a.senioridade || a.trajetoria) && (
            <View style={styles.secao} wrap={false}>
              <Text style={styles.secaoTitulo}>Senioridade e trajetória</Text>
              {a.senioridade ? (
                <Text style={styles.paragrafo}>
                  Senioridade: {a.senioridade.avaliacao}. {a.senioridade.explicacao}
                </Text>
              ) : null}
              {a.senioridade?.alertaSobrequalificacao ? (
                <Text style={[styles.paragrafo, { marginTop: 4, color: "#92400e" }]}>
                  Alerta: {a.senioridade.alertaSobrequalificacao}
                </Text>
              ) : null}
              {a.trajetoria?.evolucaoProfissional ? (
                <Text style={[styles.paragrafo, { marginTop: 4 }]}>{a.trajetoria.evolucaoProfissional}</Text>
              ) : null}
              {typeof a.trajetoria?.coerenciaComVaga === "number" ? (
                <View style={{ marginTop: 8 }}>
                  <Barra rotulo="Coerência da trajetória com a vaga" valor={a.trajetoria.coerenciaComVaga} />
                </View>
              ) : null}
              {a.trajetoria?.pontosParaInvestigar?.length > 0 && (
                <View style={{ marginTop: 4 }}>
                  <Lista itens={a.trajetoria.pontosParaInvestigar} marcador="!" cor={COR.amarelo} />
                </View>
              )}
            </View>
          )}

          {/* Perguntas */}
          {(perguntasTecnicas.length > 0 || perguntasCulturais.length > 0) && (
            <View style={styles.secao} wrap={false}>
              <Text style={styles.secaoTitulo}>Roteiro para a entrevista</Text>
              <View style={styles.caixa}>
                {perguntasTecnicas.length > 0 && (
                  <>
                    <Text style={[styles.barraRotulo, { fontFamily: "Helvetica-Bold", marginBottom: 4 }]}>Competências da vaga</Text>
                    <Lista itens={perguntasTecnicas} marcador={(i) => `${i + 1}.`} />
                  </>
                )}
                {perguntasCulturais.length > 0 && (
                  <>
                    <Text style={[styles.barraRotulo, { fontFamily: "Helvetica-Bold", marginTop: 6, marginBottom: 4 }]}>Fit cultural</Text>
                    <Lista itens={perguntasCulturais} marcador={(i) => `${i + 1}.`} />
                  </>
                )}
              </View>
            </View>
          )}

          {candidato.observacoesRH ? (
            <View style={styles.secao} wrap={false}>
              <Text style={styles.secaoTitulo}>Observações do RH</Text>
              <Text style={styles.paragrafo}>{candidato.observacoesRH}</Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.footer} fixed>
          Relatório gerado por IA em {dataGeracao} — análise sempre sujeita à validação humana do RH. Documento de uso interno e confidencial (LGPD).
        </Text>
      </Page>
    </Document>
  );
}
