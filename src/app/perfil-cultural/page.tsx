"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Valor = { nome: string; comoObservar: string };

export default function PerfilCulturalPage() {
  const [nomeEmpresa, setNomeEmpresa] = useState("");
  const [descricao, setDescricao] = useState("");
  const [valores, setValores] = useState<Valor[]>([]);
  const [pesoCultural, setPesoCultural] = useState(20);
  const [ativo, setAtivo] = useState(true);
  const [jaSalvo, setJaSalvo] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);

  useEffect(() => {
    fetch("/api/perfil-cultural")
      .then((r) => r.json())
      .then((p) => {
        setNomeEmpresa(p.nomeEmpresa || "");
        setDescricao(p.descricao || "");
        setValores(p.valores || []);
        setPesoCultural(p.pesoCultural ?? 20);
        setAtivo(p.ativo !== false);
        setJaSalvo(!!p.salvo);
        setCarregando(false);
      })
      .catch(() => setCarregando(false));
  }, []);

  function alterarValor(i: number, campo: keyof Valor, texto: string) {
    setValores((atual) => atual.map((v, j) => (j === i ? { ...v, [campo]: texto } : v)));
  }

  function adicionarValor() {
    if (valores.length >= 10) return;
    setValores((atual) => [...atual, { nome: "", comoObservar: "" }]);
  }

  function removerValor(i: number) {
    setValores((atual) => atual.filter((_, j) => j !== i));
  }

  async function salvar() {
    setSalvando(true);
    setMensagem(null);
    try {
      const res = await fetch("/api/perfil-cultural", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nomeEmpresa, descricao, valores, pesoCultural, ativo }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.erro || "Erro ao salvar.");
      setJaSalvo(true);
      setMensagem({
        tipo: "ok",
        texto: "Perfil salvo! As próximas análises de currículo já vão usar este perfil.",
      });
    } catch (err: any) {
      setMensagem({ tipo: "erro", texto: err.message });
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) return <p className="text-gray-400 text-sm">Carregando perfil...</p>;

  const valoresValidos = valores.filter((v) => v.nome.trim()).length;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <Link href="/" className="text-sm text-brand-500 hover:underline">
          ← Voltar
        </Link>
        <h1 className="text-2xl font-semibold text-gray-900 mt-1">Perfil cultural da empresa</h1>
        <p className="text-sm text-gray-500 mt-1">
          Preencha uma vez. A IA usa este perfil em toda análise de currículo para avaliar o fit
          cultural do candidato, além da aderência à vaga.
        </p>
      </div>

      {!jaSalvo && (
        <div className="card p-4 bg-yellow-50 border-yellow-200 text-sm text-yellow-800">
          Este é o perfil padrão da empresa e ele <b>já está valendo</b> nas análises. Só clique em{" "}
          <b>Salvar perfil</b> se quiser mudar alguma coisa.
        </div>
      )}

      <div className="card p-6 space-y-4">
        <div>
          <label className="label-field">Nome da empresa</label>
          <input
            className="input-field"
            value={nomeEmpresa}
            onChange={(e) => setNomeEmpresa(e.target.value)}
          />
        </div>
        <div>
          <label className="label-field">Como é trabalhar aqui</label>
          <textarea
            className="input-field min-h-[110px]"
            placeholder="Ritmo, ambiente, estilo da liderança, o que faz alguém dar certo aqui..."
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
          />
          <p className="text-xs text-gray-400 mt-1">
            Escreva como você explicaria a empresa para um candidato, sem enfeite.
          </p>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-1">
          <h2 className="font-medium text-gray-900">Valores e comportamentos esperados</h2>
          <span className="text-xs text-gray-400">{valores.length}/10</span>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          Para cada valor, diga o que conta como evidência num currículo. Quanto mais concreto, melhor
          a análise.
        </p>

        <div className="space-y-4">
          {valores.map((v, i) => (
            <div key={i} className="border border-gray-200 rounded-lg p-4">
              <div className="flex gap-3 items-start">
                <div className="flex-1 space-y-2">
                  <input
                    className="input-field font-medium"
                    placeholder="Nome do valor (ex.: Pontualidade)"
                    value={v.nome}
                    onChange={(e) => alterarValor(i, "nome", e.target.value)}
                  />
                  <textarea
                    className="input-field"
                    placeholder="O que observar no currículo"
                    value={v.comoObservar}
                    onChange={(e) => alterarValor(i, "comoObservar", e.target.value)}
                  />
                </div>
                <button
                  className="text-gray-400 hover:text-red-600 text-sm mt-2"
                  onClick={() => removerValor(i)}
                  aria-label={`Remover ${v.nome || "valor"}`}
                >
                  Remover
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          className="btn-secondary text-sm mt-4"
          onClick={adicionarValor}
          disabled={valores.length >= 10}
        >
          + Adicionar valor
        </button>
      </div>

      <div className="card p-6 space-y-4">
        <div>
          <div className="flex items-center justify-between">
            <label className="label-field mb-0">Peso do fit cultural no score final</label>
            <span className="text-sm font-semibold text-gray-900">{pesoCultural}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={40}
            step={5}
            value={pesoCultural}
            onChange={(e) => setPesoCultural(Number(e.target.value))}
            className="w-full mt-2"
          />
          <p className="text-xs text-gray-400 mt-1">
            Score final = {100 - pesoCultural}% aderência à vaga + {pesoCultural}% fit cultural. O
            limite é 40%, para a cultura nunca pesar mais que a competência para o cargo.
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" checked={ativo} onChange={(e) => setAtivo(e.target.checked)} />
          Usar o perfil cultural nas análises
        </label>
      </div>

      <div className="card p-4 bg-blue-50 border-blue-200 text-sm text-blue-900">
        <b>Como a IA usa este perfil:</b> ela procura evidências no currículo para cada valor. Quando
        o currículo não mostra nada sobre um valor (o que é comum em pontualidade, por exemplo), a nota
        fica neutra e a IA sugere perguntas para você investigar na entrevista. Fit cultural nunca é
        "parecer com quem já trabalha aqui": gênero, idade, aparência, origem e estilo de vida não
        entram na avaliação.
      </div>

      {mensagem && (
        <p className={`text-sm ${mensagem.tipo === "ok" ? "text-green-700" : "text-red-600"}`}>
          {mensagem.texto}
        </p>
      )}

      <button
        className="btn-primary"
        onClick={salvar}
        disabled={salvando || valoresValidos === 0}
      >
        {salvando ? "Salvando..." : "Salvar perfil"}
      </button>
      {valoresValidos === 0 && (
        <p className="text-xs text-gray-400">Cadastre pelo menos um valor para salvar.</p>
      )}
    </div>
  );
}
