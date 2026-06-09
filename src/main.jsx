import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const SCRIPT_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL || "";
const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || "5514998906868";

function getOrigem() {
  const params = new URLSearchParams(window.location.search);
  return params.get("origem") || "origem-nao-identificada";
}

function normalizePhone(phone) {
  return phone.replace(/\D/g, "");
}

function App() {
  const origem = useMemo(() => getOrigem(), []);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      nome: formData.get("nome")?.trim() || "",
      whatsapp: formData.get("whatsapp")?.trim() || "",
      cidade: formData.get("cidade")?.trim() || "",
      objetivo: formData.get("objetivo") || "",
      prazo: formData.get("prazo") || "",
      valorReservado: formData.get("valorReservado") || "",
      origem,
    };

    if (!payload.nome || !payload.whatsapp || !payload.cidade || !payload.objetivo || !payload.prazo || !payload.valorReservado) {
      setError("Preencha todos os campos para continuar.");
      setLoading(false);
      return;
    }

    if (!SCRIPT_URL) {
      setError("Configure a variável VITE_GOOGLE_SCRIPT_URL na Vercel.");
      setLoading(false);
      return;
    }

    try {
      await fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      setSuccess(true);
      form.reset();
    } catch (err) {
      setError("Não foi possível enviar agora. Tente novamente em instantes.");
    } finally {
      setLoading(false);
    }
  }

  const whatsappText = encodeURIComponent(
    `Olá, vi o QR Code e quero receber uma análise personalizada. Origem: ${origem}`
  );
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappText}`;

  if (success) {
    return (
      <main className="page">
        <section className="card success-card">
          <p className="eyebrow">Dados recebidos</p>
          <h1>Agora é comigo.</h1>
          <p>
            Recebi suas informações e vou te chamar pelo WhatsApp para entender seu objetivo com mais clareza.
          </p>
          <a className="button" href={whatsappUrl} target="_blank" rel="noreferrer">
            Falar agora pelo WhatsApp
          </a>
          <button className="ghost" onClick={() => setSuccess(false)}>
            Enviar outro cadastro
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="page">
      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">Análise personalizada</p>
          <h1>Compre seu imóvel e seu veículo sem entrada e sem juros</h1>
          <p className="subtitle">
            Responda algumas perguntas rápidas para receber uma análise pelo WhatsApp e entender o melhor caminho para seu objetivo.
          </p>

          <div className="benefits">
            <span>Imóvel</span>
            <span>Veículo</span>
            <span>Patrimônio</span>
          </div>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <h2>Receba sua análise</h2>
          <p className="form-description">Preencha em menos de 1 minuto.</p>

          <label>
            Nome completo
            <input name="nome" type="text" placeholder="Digite seu nome" required />
          </label>

          <label>
            WhatsApp
            <input
              name="whatsapp"
              type="tel"
              inputMode="tel"
              placeholder="(14) 99999-9999"
              required
              onBlur={(e) => {
                const clean = normalizePhone(e.target.value);
                if (clean.length < 10) setError("Confira se o WhatsApp foi digitado corretamente.");
              }}
            />
          </label>

          <label>
            Cidade
            <input name="cidade" type="text" placeholder="Digite sua cidade" required />
          </label>

          <label>
            Qual é seu principal objetivo?
            <select name="objetivo" required defaultValue="">
              <option value="" disabled>Selecione uma opção</option>
              <option value="Comprar imóvel">Comprar imóvel</option>
              <option value="Sair do aluguel">Sair do aluguel</option>
              <option value="Trocar de carro">Trocar de carro</option>
              <option value="Comprar veículo para trabalho">Comprar veículo para trabalho</option>
              <option value="Investir em patrimônio">Investir em patrimônio</option>
              <option value="Ainda estou avaliando">Ainda estou avaliando</option>
            </select>
          </label>

          <label>
            Em quanto tempo pretende realizar?
            <select name="prazo" required defaultValue="">
              <option value="" disabled>Selecione uma opção</option>
              <option value="Até 6 meses">Até 6 meses</option>
              <option value="6 a 12 meses">6 a 12 meses</option>
              <option value="1 a 2 anos">1 a 2 anos</option>
              <option value="Mais de 2 anos">Mais de 2 anos</option>
              <option value="Não sei ainda">Não sei ainda</option>
            </select>
          </label>

          <label>
            Já tem algum valor reservado?
            <select name="valorReservado" required defaultValue="">
              <option value="" disabled>Selecione uma opção</option>
              <option value="Sim">Sim</option>
              <option value="Ainda não">Ainda não</option>
              <option value="Estou começando a me planejar">Estou começando a me planejar</option>
              <option value="Prefiro falar pelo WhatsApp">Prefiro falar pelo WhatsApp</option>
            </select>
          </label>

          <input type="hidden" name="origem" value={origem} />

          <p className="consent">
            Ao enviar, você autoriza o contato pelo WhatsApp para receber uma análise sobre seu objetivo.
          </p>

          {error && <p className="error">{error}</p>}

          <button className="button" type="submit" disabled={loading}>
            {loading ? "Enviando..." : "Quero minha análise"}
          </button>
        </form>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
