'use client';

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import "./ai-flows.css";

type Lang = 'pt' | 'en';
type Kind = 'me' | 'ai' | 'tool';
type Step = { kind: Kind; label: string; note: string };
type Flow = { title: string; text: string; steps: Step[]; loop: string };

const copy: Record<Lang, {
  eyebrow: string;
  title: string;
  lead: string;
  legend: Record<Kind, string>;
  prev: string;
  next: string;
  flows: Flow[];
}> = {
  pt: {
    eyebrow: "Processo",
    title: "IA no processo",
    lead: "Como a IA entra no meu trabalho, etapa por etapa. Os quadrados brancos são os pontos em que eu decido.",
    legend: { me: "Decisão minha", ai: "IA", tool: "Ferramenta" },
    prev: "Fluxo anterior",
    next: "Próximo fluxo",
    flows: [
      {
        title: "Motion por código",
        text: "As variações de uma peça saem de uma cena escrita em código, e não animadas quadro a quadro.",
        steps: [
          { kind: "me", label: "Brief", note: "Eu defino a peça, o formato e o movimento" },
          { kind: "ai", label: "Claude Code", note: "Escreve a cena" },
          { kind: "tool", label: "HTML + GSAP", note: "A animação em código" },
          { kind: "tool", label: "Playwright + ffmpeg", note: "Render automático das variações" },
          { kind: "me", label: "Escolha", note: "Escolho uma ou peço outra rodada" },
          { kind: "tool", label: "Entrega", note: "MP4, ou MOV com fundo transparente" },
        ],
        loop: "Se nenhuma variação serve, o ajuste volta para o Claude e o render roda de novo.",
      },
      {
        title: "After Effects e Blender por script",
        text: "A IA comanda os programas de produção. A animação acontece dentro deles, sem vídeo gerado por IA.",
        steps: [
          { kind: "me", label: "Pedido", note: "O que a cena precisa ter" },
          { kind: "ai", label: "Claude Code", note: "Escreve o script" },
          { kind: "tool", label: "Ponte", note: "Script no After Effects, MCP no Blender" },
          { kind: "tool", label: "Programa", note: "After Effects ou Blender executa" },
          { kind: "me", label: "Revisão", note: "Confiro dentro do programa" },
          { kind: "tool", label: "Render", note: "Saída final do próprio programa" },
        ],
        loop: "O que eu corrijo na revisão vira o próximo script.",
      },
      {
        title: "Posts no LinkedIn",
        text: "Um sistema que escreve e publica sozinho, com regras que impedem inventar fato.",
        steps: [
          { kind: "tool", label: "Pauta", note: "Radar de notícias ou banco dos meus projetos" },
          { kind: "ai", label: "Rotina na nuvem", note: "O Claude escreve no horário marcado" },
          { kind: "ai", label: "Checagem", note: "Fato só da fonte e revisão do texto" },
          { kind: "me", label: "Fila", note: "Aviso no Telegram; eu posso vetar" },
          { kind: "tool", label: "Publicação", note: "API oficial do LinkedIn" },
        ],
        loop: "Se a checagem falha, o post não entra na fila e o motivo vai para um relatório.",
      },
      {
        title: "Memória entre projetos",
        text: "Regras e decisões ficam num só lugar, e a IA lê antes de começar qualquer tarefa.",
        steps: [
          { kind: "tool", label: "Vault no Obsidian", note: "Regras, decisões e pendências" },
          { kind: "tool", label: "GitHub", note: "Sincroniza a cada 15 minutos" },
          { kind: "ai", label: "Claude", note: "Lê o índice no começo da tarefa" },
          { kind: "ai", label: "Trabalho", note: "Segue as regras do projeto" },
          { kind: "me", label: "Aprovação", note: "Nada entra no vault sem o meu OK" },
        ],
        loop: "Cada decisão nova volta para o vault e vale nas próximas tarefas.",
      },
      {
        title: "Sites",
        text: "Do pedido ao site no ar, com uma prévia que eu aprovo antes. Esta seção foi feita assim.",
        steps: [
          { kind: "me", label: "Pedido", note: "O que muda e por quê" },
          { kind: "ai", label: "Claude Code", note: "Escreve e testa o código" },
          { kind: "tool", label: "Branch", note: "Gera uma prévia na Vercel" },
          { kind: "me", label: "Revisão", note: "Aprovo a prévia ou peço ajuste" },
          { kind: "tool", label: "No ar", note: "Publicado pela Vercel" },
        ],
        loop: "Sem a minha aprovação, nada sai da prévia.",
      },
    ],
  },
  en: {
    eyebrow: "Process",
    title: "AI in the process",
    lead: "How AI fits into my work, step by step. The white squares are the points where I decide.",
    legend: { me: "My call", ai: "AI", tool: "Tool" },
    prev: "Previous flow",
    next: "Next flow",
    flows: [
      {
        title: "Code-driven motion",
        text: "A piece's variations come out of a scene written in code instead of being animated frame by frame.",
        steps: [
          { kind: "me", label: "Brief", note: "I set the piece, the format and the motion" },
          { kind: "ai", label: "Claude Code", note: "Writes the scene" },
          { kind: "tool", label: "HTML + GSAP", note: "The animation, in code" },
          { kind: "tool", label: "Playwright + ffmpeg", note: "Renders the variations automatically" },
          { kind: "me", label: "Pick", note: "I pick one or ask for another round" },
          { kind: "tool", label: "Delivery", note: "MP4, or MOV with a transparent background" },
        ],
        loop: "If no variation works, the change goes back to Claude and the render runs again.",
      },
      {
        title: "After Effects and Blender through scripts",
        text: "AI drives the production software. The animation is built inside it, with no AI-generated video.",
        steps: [
          { kind: "me", label: "Request", note: "What the scene needs" },
          { kind: "ai", label: "Claude Code", note: "Writes the script" },
          { kind: "tool", label: "Bridge", note: "Script in After Effects, MCP in Blender" },
          { kind: "tool", label: "Software", note: "After Effects or Blender runs it" },
          { kind: "me", label: "Review", note: "I check it inside the software" },
          { kind: "tool", label: "Render", note: "Final output from the software itself" },
        ],
        loop: "Whatever I fix in review becomes the next script.",
      },
      {
        title: "LinkedIn posts",
        text: "A system that writes and publishes on its own, with rules that stop it from making things up.",
        steps: [
          { kind: "tool", label: "Topic", note: "News radar or my project bank" },
          { kind: "ai", label: "Cloud routine", note: "Claude writes at a set time" },
          { kind: "ai", label: "Checks", note: "Facts only from the source, copy review" },
          { kind: "me", label: "Queue", note: "Telegram notice; I can veto" },
          { kind: "tool", label: "Publishing", note: "Official LinkedIn API" },
        ],
        loop: "If a check fails, the post stays out of the queue and the reason goes into a report.",
      },
      {
        title: "Memory across projects",
        text: "Rules and decisions live in one place, and AI reads them before starting any task.",
        steps: [
          { kind: "tool", label: "Obsidian vault", note: "Rules, decisions and open items" },
          { kind: "tool", label: "GitHub", note: "Syncs every 15 minutes" },
          { kind: "ai", label: "Claude", note: "Reads the index at the start of a task" },
          { kind: "ai", label: "Work", note: "Follows the project's rules" },
          { kind: "me", label: "Approval", note: "Nothing goes into the vault without my OK" },
        ],
        loop: "Each new decision goes back into the vault and applies to the next tasks.",
      },
      {
        title: "Websites",
        text: "From request to live site, with a preview I approve first. This section was built this way.",
        steps: [
          { kind: "me", label: "Request", note: "What changes and why" },
          { kind: "ai", label: "Claude Code", note: "Writes and tests the code" },
          { kind: "tool", label: "Branch", note: "Creates a Vercel preview" },
          { kind: "me", label: "Review", note: "I approve the preview or ask for changes" },
          { kind: "tool", label: "Live", note: "Published by Vercel" },
        ],
        loop: "Without my approval, nothing leaves the preview.",
      },
    ],
  },
};

const enterSpring = { type: "spring" as const, stiffness: 50, damping: 15 };

function Marker({ kind }: { kind: Kind }) {
  return <span className={`flow-marker flow-marker-${kind}`} aria-hidden="true" />;
}

function FlowSlide({ flow, index, total, legend }: {
  flow: Flow;
  index: number;
  total: number;
  legend: Record<Kind, string>;
}) {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);

  return (
    <article
      ref={ref}
      className={`flow-slide ${seen ? "is-on" : ""}`}
      aria-roledescription="slide"
      aria-label={`${index + 1} / ${total}: ${flow.title}`}
    >
      <header className="flow-slide-head">
        <span className="flow-slide-count">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
        <h3 className="flow-slide-title">{flow.title}</h3>
        <p className="flow-slide-text">{flow.text}</p>
      </header>

      <ol className="flow-steps" style={{ ["--n" as string]: flow.steps.length }}>
        {flow.steps.map((step, i) => (
          <li className={`flow-step flow-step-${step.kind}`} key={step.label} style={{ ["--i" as string]: i }}>
            {i > 0 ? <span className="flow-link" aria-hidden="true" /> : null}
            <div className="flow-node">
              <Marker kind={step.kind} />
              <span className="visually-hidden">{legend[step.kind]}: </span>
              <span className="flow-node-label">{step.label}</span>
              <span className="flow-node-note">{step.note}</span>
            </div>
          </li>
        ))}
      </ol>

      <p className="flow-loop">
        <span aria-hidden="true">↺</span>
        {flow.loop}
      </p>
    </article>
  );
}

export default function AiFlows({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const total = t.flows.length;

  // Qual slide está mais à vista no trilho
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const slides = Array.from(track.querySelectorAll<HTMLElement>(".flow-slide"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(slides.indexOf(entry.target as HTMLElement));
          }
        });
      },
      { root: track, threshold: 0.6 }
    );
    slides.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [lang]);

  const goTo = useCallback(
    (i: number) => {
      const track = trackRef.current;
      if (!track) return;
      const slides = track.querySelectorAll<HTMLElement>(".flow-slide");
      const target = slides[Math.max(0, Math.min(total - 1, i))];
      if (!target) return;
      track.scrollTo({
        left: target.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft || "0"),
        behavior: reduce ? "auto" : "smooth",
      });
    },
    [reduce, total]
  );

  const from = reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(30px)" };
  const to = reduce ? { opacity: 1 } : { opacity: 1, transform: "translateY(0px)" };

  return (
    <section className="portfolio-flows" id="ia" aria-labelledby="flows-title">
      <motion.div
        className="portfolio-flows-head"
        initial={from}
        whileInView={to}
        viewport={{ once: true, margin: "-10%" }}
        transition={enterSpring}
      >
        <div className="portfolio-flows-intro">
          <span className="portfolio-flows-eyebrow">{t.eyebrow}</span>
          <h2 className="portfolio-flows-title" id="flows-title">{t.title}</h2>
          <p className="portfolio-flows-lead">{t.lead}</p>
        </div>

        <div className="portfolio-flows-side">
          <ul className="flow-legend">
            {(["me", "ai", "tool"] as Kind[]).map((k) => (
              <li key={k}>
                <Marker kind={k} />
                {t.legend[k]}
              </li>
            ))}
          </ul>
          <div className="flow-controls">
            <button
              type="button"
              className="flow-btn"
              onClick={() => goTo(active - 1)}
              disabled={active === 0}
              aria-label={t.prev}
            >
              ←
            </button>
            <button
              type="button"
              className="flow-btn"
              onClick={() => goTo(active + 1)}
              disabled={active === total - 1}
              aria-label={t.next}
            >
              →
            </button>
          </div>
        </div>
      </motion.div>

      <div
        ref={trackRef}
        className="flow-track"
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label={t.title}
        data-lenis-prevent
      >
        {t.flows.map((flow, i) => (
          <FlowSlide key={`${lang}-${flow.title}`} flow={flow} index={i} total={total} legend={t.legend} />
        ))}
      </div>

      <div className="flow-dots" aria-hidden="true">
        {t.flows.map((flow, i) => (
          <span key={flow.title} className={`flow-dot ${i === active ? "is-active" : ""}`} />
        ))}
      </div>
    </section>
  );
}
