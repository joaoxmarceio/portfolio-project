'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { createPortal } from "react-dom";
import { min } from "../lib/min";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import "./ai-flows.css";

// Inter no tamanho óptico Display (opsz 32): dados técnicos dos diagramas
const interDisplay = Inter({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-inter-display",
  display: "swap",
});

// TASA Orbiter (SIL OFL 1.1, licença em ./fonts/TASAOrbiter-OFL.txt): títulos e textos da seção
const tasaOrbiter = localFont({
  src: "./fonts/TASAOrbiter-VariableFont_wght.ttf",
  weight: "400 800",
  variable: "--font-tasa-orbiter",
  display: "swap",
});

type Lang = 'pt' | 'en';
type Kind = 'me' | 'ai' | 'tool';
type T = { pt: string; en: string };
const L = (pt: string, en: string): T => ({ pt, en });

type GNode = {
  id: string;
  lane: string;
  col: number;
  kind: Kind;
  // [tipo, título, ...campos]
  text: { pt: string[]; en: string[] };
  stack?: boolean;
  example?: Example;
};
// Exemplo real ligado a um nó: arquivo de verdade que saiu daquela etapa
type Example = {
  kind: 'img' | 'video';
  src: string;
  poster?: string;
  file: string;
  caption: T;
  // recorte da miniatura no nó (a ampliação mostra a imagem inteira)
  position?: string;
};
type GEdge = { from: string; to: string; label?: T; loop?: boolean };
type Flow = {
  title: T;
  text: T;
  lanes: { id: string; label: T }[];
  nodes: GNode[];
  edges: GEdge[];
  stack: T;
  loop: T;
};

// Cada fato aqui vem de um fluxo real do João (repositórios, vault e rotinas).
const FLOWS: Flow[] = [
  {
    title: L("Motion por código", "Code-driven motion"),
    text: L(
      "As variações saem de uma cena escrita em código e renderizada sozinha. Eu entro no brief e na escolha.",
      "Variations come out of a scene written in code and rendered on its own. I step in at the brief and at the pick."
    ),
    lanes: [
      { id: "me", label: L("Eu", "Me") },
      { id: "ai", label: L("IA", "AI") },
      { id: "local", label: L("PC local", "Local PC") },
    ],
    nodes: [
      { id: "brief", lane: "me", col: 1, kind: "me", text: { pt: ["Entrada", "Brief", "skill brief-motion", "formato, ritmo e saída"], en: ["Input", "Brief", "brief-motion skill", "format, pace, output"] } },
      { id: "claude", lane: "ai", col: 2, kind: "ai", text: { pt: ["Agente", "Claude Code", "escreve a cena", "ajusta a cada rodada"], en: ["Agent", "Claude Code", "writes the scene", "adjusts each round"] } },
      { id: "cena", lane: "local", col: 3, kind: "tool", text: { pt: ["Cena", "HTML + SVG + GSAP", "timeline em código", "conferência automática"], en: ["Scene", "HTML + SVG + GSAP", "timeline in code", "automated checks"] } },
      { id: "render", lane: "local", col: 4, kind: "tool", text: { pt: ["Render", "Playwright + ffmpeg", "render.mjs", "quadros → vídeo"], en: ["Render", "Playwright + ffmpeg", "render.mjs", "frames → video"] } },
      { id: "prancha", lane: "me", col: 5, kind: "me", stack: true, example: { kind: "img", src: "/ia/construcao-prancha-AB.png", file: "construcao-prancha-AB.png", caption: L("Prancha A/B real da peça Construção, da BALUARTE: quadros do próprio motor, com a opção recomendada marcada.", "The real A/B board for BALUARTE's Construção piece: frames from the engine itself, with the recommended option marked.") }, text: { pt: ["Decisão", "Prancha A/B", "comparo as variações"], en: ["Decision", "A/B board", "I compare variations"] } },
      { id: "entrega", lane: "local", col: 6, kind: "tool", example: { kind: "video", src: "/PROJECTS/branding_guidelines/baluarte/03.mp4", poster: "/ia/construcao-poster.jpg", file: "BALUARTE-construcao.mp4", caption: L("Peça final: Construção, da BALUARTE, renderizada pelo motor.", "Final piece: BALUARTE's Construção, rendered by the engine.") }, text: { pt: ["Saída", "Entrega", "MP4 1920×1080", "MOV com alfa"], en: ["Output", "Delivery", "MP4 1920×1080", "MOV with alpha"] } },
    ],
    edges: [
      { from: "brief", to: "claude", label: L("brief.md", "brief.md") },
      { from: "claude", to: "cena", label: L("código", "code") },
      { from: "cena", to: "render", label: L("cena", "scene") },
      { from: "render", to: "prancha", label: L("variações", "variants") },
      { from: "prancha", to: "entrega", label: L("aprovada", "approved") },
      { from: "prancha", to: "claude", label: L("ajuste", "changes"), loop: true },
    ],
    stack: L("Claude Code · Node · Playwright · Chrome · ffmpeg · GSAP", "Claude Code · Node · Playwright · Chrome · ffmpeg · GSAP"),
    loop: L(
      "Se nenhuma variação serve, o ajuste volta para o Claude e o render roda de novo.",
      "If no variation works, the change goes back to Claude and the render runs again."
    ),
  },
  {
    title: L("After Effects e Blender por script", "After Effects and Blender through scripts"),
    text: L(
      "A IA comanda os dois programas em paralelo. A animação acontece dentro deles, sem vídeo gerado por IA.",
      "AI drives both programs in parallel. The animation is built inside them, with no AI-generated video."
    ),
    lanes: [
      { id: "me", label: L("Eu", "Me") },
      { id: "ai", label: L("IA", "AI") },
      { id: "ae", label: L("After Effects", "After Effects") },
      { id: "bl", label: L("Blender", "Blender") },
    ],
    nodes: [
      { id: "pedido", lane: "me", col: 1, kind: "me", text: { pt: ["Entrada", "Pedido", "o que a cena precisa", "referência e formato"], en: ["Input", "Request", "what the scene needs", "reference and format"] } },
      { id: "claude", lane: "ai", col: 2, kind: "ai", text: { pt: ["Agente", "Claude Code", "escreve o script", "um por programa"], en: ["Agent", "Claude Code", "writes the script", "one per program"] } },
      { id: "ponte", lane: "ae", col: 3, kind: "tool", text: { pt: ["Ponte", "ponte.jsx", "roda dentro do AE", "executa o que chega"], en: ["Bridge", "ponte.jsx", "runs inside AE", "executes what arrives"] } },
      { id: "mcp", lane: "bl", col: 3, kind: "tool", text: { pt: ["Ponte", "MCP do Blender", "executa Python (bpy)", "lê a cena e responde"], en: ["Bridge", "Blender MCP", "runs Python (bpy)", "reads the scene back"] } },
      { id: "comp", lane: "ae", col: 4, kind: "tool", text: { pt: ["Cena", "Comp", "camadas, câmera, 3D", "blur na comp de saída"], en: ["Scene", "Comp", "layers, camera, 3D", "blur on the output comp"] } },
      { id: "cenabl", lane: "bl", col: 4, kind: "tool", text: { pt: ["Cena", "Cena 3D", "objetos e materiais", "montados por script"], en: ["Scene", "3D scene", "objects and materials", "built by script"] } },
      { id: "revisao", lane: "me", col: 5, kind: "me", example: { kind: "img", src: "/ia/cartoes-3d-folha.png", file: "cartoes-3d-folha.png", caption: L("Folha de quadros da prévia dos cartões 3D da BALUARTE, usada na revisão.", "Frame sheet from the BALUARTE 3D business card preview, used in review.") }, text: { pt: ["Decisão", "Revisão", "confiro no programa"], en: ["Decision", "Review", "I check it in the app"] } },
      { id: "renderae", lane: "ae", col: 6, kind: "tool", example: { kind: "video", src: "/PROJECTS/branding_guidelines/baluarte/06.mp4", poster: "/ia/cartoes-3d-poster.jpg", file: "BALUARTE-cartoes-3D.mp4", caption: L("Render final dos cartões 3D da BALUARTE no After Effects.", "Final render of the BALUARTE 3D business cards in After Effects.") }, text: { pt: ["Saída", "Render AE", "do próprio programa"], en: ["Output", "AE render", "from the app itself"] } },
      { id: "renderbl", lane: "bl", col: 6, kind: "tool", text: { pt: ["Saída", "Render Blender", "Cycles com OPTIX"], en: ["Output", "Blender render", "Cycles with OPTIX"] } },
    ],
    edges: [
      { from: "pedido", to: "claude", label: L("pedido", "request") },
      { from: "claude", to: "ponte", label: L(".jsx", ".jsx") },
      { from: "claude", to: "mcp", label: L("Python", "Python") },
      { from: "ponte", to: "comp" },
      { from: "mcp", to: "cenabl" },
      { from: "comp", to: "revisao" },
      { from: "cenabl", to: "revisao" },
      { from: "revisao", to: "renderae", label: L("ok", "ok") },
      { from: "revisao", to: "renderbl", label: L("ok", "ok") },
      { from: "revisao", to: "claude", label: L("correção", "fixes"), loop: true },
    ],
    stack: L("Claude Code · ExtendScript · MCP · Python · After Effects 2026 · Blender", "Claude Code · ExtendScript · MCP · Python · After Effects 2026 · Blender"),
    loop: L("O que eu corrijo na revisão vira o próximo script.", "Whatever I fix in review becomes the next script."),
  },
  {
    title: L("Posts no LinkedIn", "LinkedIn posts"),
    text: L(
      "Um sistema que escreve e publica sozinho todo dia, com regras que impedem inventar fato e um veto meu antes de sair.",
      "A system that writes and publishes every day on its own, with rules that stop it from making things up and a veto from me before anything goes out."
    ),
    lanes: [
      { id: "me", label: L("Eu", "Me") },
      { id: "ai", label: L("IA", "AI") },
      { id: "srv", label: L("Servidor", "Server") },
      { id: "ext", label: L("Externo", "External") },
    ],
    nodes: [
      { id: "radar", lane: "srv", col: 1, kind: "tool", text: { pt: ["Gatilho", "Radar", "cron-job.org, 8h", "Groq ranqueia notícias"], en: ["Trigger", "Radar", "cron-job.org, 8am", "Groq ranks the news"] } },
      { id: "rotina", lane: "ai", col: 2, kind: "ai", text: { pt: ["Agente", "Rotina na nuvem", "Claude, 9h35 e 15h", "segue ROTINA.md"], en: ["Agent", "Cloud routine", "Claude, 9:35 and 3pm", "follows ROTINA.md"] } },
      { id: "checagem", lane: "ai", col: 3, kind: "ai", text: { pt: ["Checagem", "Regras + scanners", "fato só da fonte", "revisão do texto"], en: ["Checks", "Rules + scanners", "facts only from source", "copy review"] } },
      { id: "fila", lane: "srv", col: 4, kind: "tool", text: { pt: ["Dados", "Branch dados", "fila/ e relatorios/", "no GitHub"], en: ["Data", "dados branch", "fila/ and relatorios/", "on GitHub"] } },
      { id: "bot", lane: "ext", col: 5, kind: "tool", text: { pt: ["Aviso", "Bot no Telegram", "avisa antes de sair"], en: ["Notice", "Telegram bot", "warns before posting"] } },
      { id: "veto", lane: "me", col: 5, kind: "me", text: { pt: ["Decisão", "Veto", "publicar, cancelar", "ou /pausar"], en: ["Decision", "Veto", "publish, cancel", "or /pausar"] } },
      { id: "linkedin", lane: "ext", col: 6, kind: "tool", example: { kind: "img", src: "/ia/zetta-post-1.jpg", file: "zetta-1.jpg", position: "100% 62%", caption: L("Primeiro slide do carrossel da Zetta, o primeiro post do sistema, publicado em 12/11/2026.", "First slide of the Zetta carousel, the system's first post, published on 11/12/2026.") }, text: { pt: ["Saída", "API do LinkedIn", "10h30 e 17h", "imagem ou PDF"], en: ["Output", "LinkedIn API", "10:30am and 5pm", "image or PDF"] } },
    ],
    edges: [
      { from: "radar", to: "rotina", label: L("pauta", "topic") },
      { from: "rotina", to: "checagem", label: L("rascunho", "draft") },
      { from: "checagem", to: "fila", label: L("post.json", "post.json") },
      { from: "fila", to: "bot", label: L("aviso", "notice") },
      { from: "bot", to: "veto" },
      { from: "veto", to: "linkedin", label: L("publica", "publish") },
    ],
    stack: L(
      "Rotinas do Claude · Vercel · GitHub · Groq · Telegram · API do LinkedIn · cron-job.org",
      "Claude routines · Vercel · GitHub · Groq · Telegram · LinkedIn API · cron-job.org"
    ),
    loop: L(
      "Se a checagem falha, o post não entra na fila e o motivo vai para um relatório.",
      "If a check fails, the post stays out of the queue and the reason goes into a report."
    ),
  },
  {
    title: L("Memória entre projetos", "Memory across projects"),
    text: L(
      "Regras e decisões ficam num vault versionado. A IA lê o mapa antes de trabalhar e só grava com o meu OK.",
      "Rules and decisions live in a versioned vault. AI reads the map before working and only writes with my OK."
    ),
    lanes: [
      { id: "me", label: L("Eu", "Me") },
      { id: "ai", label: L("IA", "AI") },
      { id: "files", label: L("Arquivos", "Files") },
      { id: "gh", label: L("GitHub", "GitHub") },
    ],
    nodes: [
      { id: "tarefa", lane: "me", col: 1, kind: "me", text: { pt: ["Entrada", "Tarefa", "em qualquer projeto"], en: ["Input", "Task", "in any project"] } },
      { id: "claude", lane: "ai", col: 2, kind: "ai", text: { pt: ["Agente", "Claude Code", "CLAUDE.md global", "e o do projeto"], en: ["Agent", "Claude Code", "global CLAUDE.md", "and the project's"] } },
      { id: "index", lane: "files", col: 3, kind: "tool", text: { pt: ["Mapa", "00-INDEX.md", "uma linha por nota"], en: ["Map", "00-INDEX.md", "one line per note"] } },
      { id: "notas", lane: "files", col: 4, kind: "tool", example: { kind: "img", src: "/ia/vault-grafo.jpg", file: "grafo-do-vault", position: "45% 50%", caption: L("O grafo do vault no Obsidian: cada ponto é uma nota, a forma diz o tipo (projeto, decisão, reunião, pesquisa) e a cor diz a área.", "The vault graph in Obsidian: each point is a note, the shape shows its type (project, decision, meeting, research) and the color shows its area.") }, text: { pt: ["Contexto", "Notas do projeto", "regras, decisões", "pendências"], en: ["Context", "Project notes", "rules, decisions", "open items"] } },
      { id: "trabalho", lane: "ai", col: 4, kind: "ai", text: { pt: ["Execução", "Trabalho", "segue as regras", "propõe o que gravar"], en: ["Execution", "Work", "follows the rules", "proposes what to save"] } },
      { id: "aprov", lane: "me", col: 5, kind: "me", text: { pt: ["Decisão", "Aprovação", "grava só com OK", "status: rascunho"], en: ["Decision", "Approval", "saves only with OK", "status: draft"] } },
      { id: "vault", lane: "gh", col: 6, kind: "tool", text: { pt: ["Sync", "vault-claude", "sync a cada 15 min", "lido também na nuvem"], en: ["Sync", "vault-claude", "syncs every 15 min", "also read in the cloud"] } },
    ],
    edges: [
      { from: "tarefa", to: "claude" },
      { from: "claude", to: "index", label: L("lê", "reads") },
      { from: "index", to: "notas", label: L("filtra", "filters") },
      { from: "notas", to: "trabalho", label: L("contexto", "context") },
      { from: "trabalho", to: "aprov", label: L("proposta", "proposal") },
      { from: "aprov", to: "vault", label: L("nota nova", "new note") },
      { from: "vault", to: "claude", label: L("próxima tarefa", "next task"), loop: true },
    ],
    stack: L("Obsidian · Markdown · Git · GitHub · Agendador do Windows · Claude Code", "Obsidian · Markdown · Git · GitHub · Windows Task Scheduler · Claude Code"),
    loop: L("Cada decisão aprovada volta para o vault e vale nas próximas tarefas.", "Each approved decision goes back into the vault and applies to the next tasks."),
  },
  {
    title: L("Sites", "Websites"),
    text: L(
      "Do pedido ao site no ar, com build obrigatório e uma prévia que eu aprovo antes. Esta seção foi feita assim.",
      "From request to live site, with a required build and a preview I approve first. This section was built this way."
    ),
    lanes: [
      { id: "me", label: L("Eu", "Me") },
      { id: "ai", label: L("IA", "AI") },
      { id: "repo", label: L("Repositório", "Repository") },
      { id: "vercel", label: L("Vercel", "Vercel") },
    ],
    nodes: [
      { id: "pedido", lane: "me", col: 1, kind: "me", text: { pt: ["Entrada", "Pedido", "o que muda e por quê"], en: ["Input", "Request", "what changes and why"] } },
      { id: "claude", lane: "ai", col: 2, kind: "ai", text: { pt: ["Agente", "Claude Code", "Next.js + React", "testa no navegador"], en: ["Agent", "Claude Code", "Next.js + React", "tests in the browser"] } },
      { id: "build", lane: "repo", col: 3, kind: "tool", text: { pt: ["Gate", "Build", "npm run build passa", "push na branch"], en: ["Gate", "Build", "npm run build passes", "push to a branch"] } },
      { id: "previa", lane: "vercel", col: 4, kind: "tool", text: { pt: ["Prévia", "Deploy da branch", "link próprio", "fora do ar"], en: ["Preview", "Branch deploy", "its own link", "not live"] } },
      { id: "revisao", lane: "me", col: 5, kind: "me", text: { pt: ["Decisão", "Revisão", "aprovo ou peço ajuste"], en: ["Decision", "Review", "approve or ask for changes"] } },
      { id: "prod", lane: "vercel", col: 6, kind: "tool", example: { kind: "img", src: "/og-image-v2.jpg", file: "joaomarceio.com.br", caption: L("A primeira tela deste site, no ar.", "The first screen of this site, live.") }, text: { pt: ["Produção", "main", "merge com meu OK", "joaomarceio.com.br"], en: ["Production", "main", "merge with my OK", "joaomarceio.com.br"] } },
    ],
    edges: [
      { from: "pedido", to: "claude" },
      { from: "claude", to: "build", label: L("código", "code") },
      { from: "build", to: "previa", label: L("push", "push") },
      { from: "previa", to: "revisao", label: L("link", "link") },
      { from: "revisao", to: "prod", label: L("merge", "merge") },
      { from: "revisao", to: "claude", label: L("ajuste", "changes"), loop: true },
    ],
    stack: L("Claude Code · Next.js · React · GSAP · Framer Motion · Git · Vercel", "Claude Code · Next.js · React · GSAP · Framer Motion · Git · Vercel"),
    loop: L(
      "Esta seção está numa prévia assim, esperando a minha aprovação.",
      "This section sits in a preview like this, waiting for my approval."
    ),
  },
];

const UI = {
  pt: {
    eyebrow: "Processo",
    title: "IA no processo",
    lead: "Os sistemas que montei para trabalhar com IA, desenhados como funcionam: quem faz cada etapa, por onde os arquivos passam e onde eu decido.",
    legend: { me: "Decisão minha", ai: "IA", tool: "Ferramenta" } as Record<Kind, string>,
    flow: "Fluxo de dados",
    back: "Retorno",
    prev: "Fluxo anterior",
    next: "Próximo fluxo",
    stack: "Stack",
    open: "Ver os diagramas",
    close: "Recolher",
    example: "Exemplo real (clique para ampliar)",
    exampleOf: "Exemplo real",
    closeExample: "Fechar",
  },
  en: {
    eyebrow: "Process",
    title: "AI in the process",
    lead: "The systems I built to work with AI, drawn the way they run: who handles each step, where the files go and where I decide.",
    legend: { me: "My call", ai: "AI", tool: "Tool" } as Record<Kind, string>,
    flow: "Data flow",
    back: "Feedback loop",
    prev: "Previous flow",
    next: "Next flow",
    stack: "Stack",
    open: "See the diagrams",
    close: "Collapse",
    example: "Real example (click to enlarge)",
    exampleOf: "Real example",
    closeExample: "Close",
  },
};

const enterSpring = { type: "spring" as const, stiffness: 50, damping: 15 };

type Box = { x: number; y: number; w: number; h: number };
type EdgeGeo = { d: string; lx: number; ly: number; showLabel: boolean; delay: number; loop: boolean; label?: T };

/** Ponto da curva cúbica em t = 0,5. */
const mid = (p0: number, p1: number, p2: number, p3: number) => 0.125 * p0 + 0.375 * p1 + 0.375 * p2 + 0.125 * p3;

// Abre a ampliação de um exemplo real (fica no nível da seção, fora dos nós animados)
const ExampleCtx = React.createContext<(ex: Example) => void>(() => {});

/** Vídeo pequeno dentro do nó: só toca quando está na tela; com movimento reduzido fica no pôster. */
function ExVideo({ ex }: { ex: Example }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const v = ref.current;
    if (!v || reduce) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.5 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduce]);
  return <video ref={ref} src={ex.src} poster={min(ex.poster)} muted loop playsInline preload="none" />;
}

function NodeExample({ ex, lang }: { ex: Example; lang: Lang }) {
  const openExample = React.useContext(ExampleCtx);
  return (
    <button
      type="button"
      className="gnode-ex"
      onClick={() => openExample(ex)}
      aria-label={`${UI[lang].exampleOf}: ${ex.caption[lang]}`}
    >
      <span className="gnode-ex-media">
        {ex.kind === "video" ? (
          <ExVideo ex={ex} />
        ) : (
          <img src={min(ex.src)} alt="" loading="lazy" style={ex.position ? { objectPosition: ex.position } : undefined} />
        )}
      </span>
      <span className="gnode-ex-file">
        <span aria-hidden="true">↗</span>
        {ex.file}
      </span>
    </button>
  );
}

/** Ampliação do exemplo: fundo escuro, mídia inteira, legenda. Fecha no botão, no fundo ou no Esc. */
function ExampleLightbox({ ex, lang, onClose }: { ex: Example | null; lang: Lang; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!ex) return;
    const back = document.activeElement as HTMLElement | null;
    const lenis = (window as any).__lenis;
    lenis?.stop?.();
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      lenis?.start?.();
      back?.focus?.();
    };
  }, [ex, onClose]);

  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {ex ? (
        <motion.div
          className={`ex-lightbox ${interDisplay.variable} ${tasaOrbiter.variable}`}
          role="dialog"
          aria-modal="true"
          aria-label={ex.caption[lang]}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
          onClick={onClose}
        >
          <motion.figure
            className="ex-lightbox-figure"
            initial={reduce ? false : { opacity: 0, transform: "scale(0.97)" }}
            animate={{ opacity: 1, transform: "scale(1)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, transform: "scale(0.98)" }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {ex.kind === "video" ? (
              <video src={ex.src} poster={ex.poster} autoPlay={!reduce} controls={!!reduce} muted loop playsInline />
            ) : (
              <img src={ex.src} alt={ex.caption[lang]} loading="lazy" />
            )}
            <figcaption>
              <span className="ex-lightbox-tag">{UI[lang].exampleOf}</span>
              <span className="ex-lightbox-file">{ex.file}</span>
              <span className="ex-lightbox-text">{ex.caption[lang]}</span>
            </figcaption>
            <button ref={closeRef} type="button" className="ex-lightbox-close" onClick={onClose}>
              {UI[lang].closeExample} <span aria-hidden="true">×</span>
            </button>
          </motion.figure>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}

function Graph({ flow, lang, seen }: { flow: Flow; lang: Lang; seen: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [vertical, setVertical] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [edges, setEdges] = useState<EdgeGeo[]>([]);
  const markerId = `arrow-${flow.title.en.replace(/[^a-z]/gi, "")}`;
  const laneIndex = (id: string) => flow.lanes.findIndex((l) => l.id === id);
  const cols = Math.max(...flow.nodes.map((n) => n.col));

  // Ordem de leitura no modo vertical: coluna, depois raia
  const ordered = [...flow.nodes].sort((a, b) => a.col - b.col || laneIndex(a.lane) - laneIndex(b.lane));

  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const isVertical = wrap.clientWidth < 720;
    setVertical(isVertical);
    setSize({ w: wrap.clientWidth, h: wrap.clientHeight });

    const box = (id: string): Box | null => {
      const el = nodeRefs.current[id];
      if (!el) return null;
      return { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
    };
    const order = (id: string) => ordered.findIndex((n) => n.id === id);
    const nodeById = (id: string) => flow.nodes.find((n) => n.id === id)!;

    const geos: EdgeGeo[] = [];
    for (const e of flow.edges) {
      const a = box(e.from);
      const b = box(e.to);
      if (!a || !b) continue;
      const na = nodeById(e.from);
      const nb = nodeById(e.to);
      const delay = 150 + na.col * 90;
      let sx: number, sy: number, ex: number, ey: number, c1x: number, c1y: number, c2x: number, c2y: number;
      let showLabel = true;

      if (!isVertical) {
        if (e.loop) {
          // Retorno: sai pelo topo, passa acima das raias e desce no destino
          sx = a.x + a.w / 2; sy = a.y;
          ex = b.x + b.w / 2; ey = b.y;
          const top = 6;
          c1x = sx; c1y = top; c2x = ex; c2y = top;
        } else if (na.col === nb.col) {
          const down = laneIndex(na.lane) < laneIndex(nb.lane);
          sx = a.x + a.w / 2; sy = down ? a.y + a.h : a.y;
          ex = b.x + b.w / 2; ey = down ? b.y : b.y + b.h;
          const dy = (ey - sy) / 2;
          c1x = sx; c1y = sy + dy; c2x = ex; c2y = ey - dy;
        } else {
          sx = a.x + a.w; sy = a.y + a.h / 2;
          ex = b.x; ey = b.y + b.h / 2;
          const dx = (ex - sx) / 2;
          c1x = sx + dx; c1y = sy; c2x = ex - dx; c2y = ey;
        }
      } else {
        const oa = order(e.from);
        const ob = order(e.to);
        if (!e.loop && ob === oa + 1) {
          sx = a.x + a.w / 2; sy = a.y + a.h;
          ex = b.x + b.w / 2; ey = b.y;
          const dy = (ey - sy) / 2;
          c1x = sx; c1y = sy + dy; c2x = ex; c2y = ey - dy;
        } else if (!e.loop && ob > oa) {
          // Pula etapas: contorna pela esquerda
          sx = a.x; sy = a.y + a.h / 2;
          ex = b.x; ey = b.y + b.h / 2;
          c1x = sx - 22; c1y = sy; c2x = ex - 22; c2y = ey;
          showLabel = false;
        } else {
          // Retorno: contorna pela direita
          sx = a.x + a.w; sy = a.y + a.h / 2;
          ex = b.x + b.w; ey = b.y + b.h / 2;
          c1x = sx + 22; c1y = sy; c2x = ex + 22; c2y = ey;
          showLabel = false;
        }
      }

      geos.push({
        d: `M ${sx} ${sy} C ${c1x} ${c1y} ${c2x} ${c2y} ${ex} ${ey}`,
        lx: mid(sx, c1x, c2x, ex),
        ly: mid(sy, c1y, c2y, ey),
        showLabel: showLabel && !!e.label,
        delay,
        loop: !!e.loop,
        label: e.label,
      });
    }
    setEdges(geos);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flow, lang]);

  useLayoutEffect(() => {
    measure();
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(wrap);
    // fontes carregam depois e mudam a altura dos nós
    if (document.fonts?.ready) document.fonts.ready.then(() => measure());
    return () => ro.disconnect();
  }, [measure]);

  // Depois de trocar entre horizontal e vertical, o layout muda: mede de novo
  useEffect(() => {
    const id = requestAnimationFrame(() => measure());
    return () => cancelAnimationFrame(id);
  }, [vertical, measure]);

  const laneRow = (id: string) => laneIndex(id) + 2;

  return (
    <div
      ref={wrapRef}
      className={`graph ${vertical ? "is-vertical" : ""} ${seen ? "is-seen" : ""}`}
      style={{ ["--cols" as string]: cols, ["--lanes" as string]: flow.lanes.length }}
    >
      {!vertical && (
        <>
          {Array.from({ length: cols }, (_, i) => (
            <span key={`tick${i}`} className="graph-tick" style={{ gridColumn: i + 1 }} aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
          ))}
          {flow.lanes.map((lane) => (
            <div key={lane.id} className="graph-lane" style={{ gridRow: laneRow(lane.id) }} aria-hidden="true">
              <span className="graph-lane-label">{lane.label[lang]}</span>
            </div>
          ))}
        </>
      )}

      {(vertical ? ordered : flow.nodes).map((node) => {
        const [type, title, ...fields] = node.text[lang];
        const lane = flow.lanes.find((l) => l.id === node.lane)!;
        return (
          <div
            key={node.id}
            ref={(el) => { nodeRefs.current[node.id] = el; }}
            className={`gnode gnode-${node.kind}`}
            style={
              vertical
                ? { ["--c" as string]: node.col }
                : { gridRow: laneRow(node.lane), gridColumn: node.col, ["--c" as string]: node.col }
            }
          >
            <div className="gnode-head">
              <span className={`flow-marker flow-marker-${node.kind}`} aria-hidden="true" />
              <span className="gnode-type">{type}</span>
              {vertical ? <span className="gnode-lane">{lane.label[lang]}</span> : null}
            </div>
            <div className="gnode-title">{title}</div>
            {node.stack ? (
              <div className="gnode-stack" aria-hidden="true">
                <i /><i className="is-pick" /><i /><i />
              </div>
            ) : null}
            {fields.length ? (
              <ul className="gnode-fields">
                {fields.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            ) : null}
            {node.example ? <NodeExample ex={node.example} lang={lang} /> : null}
          </div>
        );
      })}

      <ul
        className="graph-legend"
        style={vertical ? undefined : { gridRow: flow.lanes.length + 2, gridColumn: "1 / -1" }}
      >
        {(["me", "ai", "tool"] as Kind[]).map((k) => (
          <li key={k}>
            <span className={`flow-marker flow-marker-${k}`} aria-hidden="true" />
            {UI[lang].legend[k]}
          </li>
        ))}
        <li>
          <span className="legend-line" aria-hidden="true" />
          {UI[lang].flow}
        </li>
        <li>
          <span className="legend-line is-loop" aria-hidden="true" />
          {UI[lang].back}
        </li>
        {flow.nodes.some((n) => n.example) ? (
          <li>
            <span className="legend-ex" aria-hidden="true" />
            {UI[lang].example}
          </li>
        ) : null}
      </ul>

      <svg className="graph-edges" width={size.w} height={size.h} viewBox={`0 0 ${size.w || 1} ${size.h || 1}`} aria-hidden="true">
        <defs>
          <marker id={markerId} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 8 4 L 0 8 z" className="graph-arrow" />
          </marker>
        </defs>
        {edges.map((g, i) => (
          <g key={i} className={`edge ${g.loop ? "edge-loop" : ""}`} style={{ ["--d" as string]: `${g.delay}ms` }}>
            <path className="edge-line" d={g.d} pathLength={1} markerEnd={`url(#${markerId})`} />
            <path className="edge-flow" d={g.d} pathLength={100} />
          </g>
        ))}
      </svg>

      {edges.map((g, i) =>
        g.showLabel ? (
          <span
            key={`l${i}`}
            className={`edge-label ${vertical ? "is-side" : ""} ${g.loop ? "is-loop" : ""}`}
            style={{ left: g.lx, top: g.ly, ["--d" as string]: `${g.delay + 250}ms` }}
            aria-hidden="true"
          >
            {g.label?.[lang]}
          </span>
        ) : null
      )}
    </div>
  );
}

function FlowSlide({ flow, index, total, lang, active }: {
  flow: Flow;
  index: number;
  total: number;
  lang: Lang;
  active: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  const t = UI[lang];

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
      // basta um pedaço à vista: os quadros com exemplos são altos e às vezes começam no meio da tela
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);

  return (
    <article
      ref={ref}
      className={`flow-slide ${active ? "is-active" : ""}`}
      aria-roledescription="slide"
      aria-label={`${index + 1} / ${total}: ${flow.title[lang]}`}
    >
      <header className="flow-slide-head">
        <span className="flow-slide-count">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
        <h3 className="flow-slide-title">{flow.title[lang]}</h3>
        <p className="flow-slide-text">{flow.text[lang]}</p>
      </header>

      <Graph flow={flow} lang={lang} seen={seen} />

      <footer className="flow-slide-foot">
        <p className="flow-loop">
          <span aria-hidden="true">↺</span>
          {flow.loop[lang]}
        </p>
        <p className="flow-stack">
          <span>{t.stack}</span>
          {flow.stack[lang]}
        </p>
      </footer>
    </article>
  );
}

export default function AiFlows({ lang }: { lang: Lang }) {
  const t = UI[lang];
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [example, setExample] = useState<Example | null>(null);
  const closeExample = useCallback(() => setExample(null), []);
  const total = FLOWS.length;

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const slides = Array.from(track.querySelectorAll<HTMLElement>(".flow-slide"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(slides.indexOf(entry.target as HTMLElement));
        });
      },
      { root: track, threshold: 0.6 }
    );
    slides.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const goTo = useCallback(
    (i: number) => {
      const track = trackRef.current;
      if (!track) return;
      const slides = track.querySelectorAll<HTMLElement>(".flow-slide");
      const target = slides[Math.max(0, Math.min(total - 1, i))];
      if (!target) return;
      const pad = parseFloat(getComputedStyle(track).paddingLeft || "0");
      track.scrollTo({ left: target.offsetLeft - track.offsetLeft - pad, behavior: reduce ? "auto" : "smooth" });
    },
    [reduce, total]
  );

  // Abre a seção já no fluxo escolhido
  const openAt = useCallback(
    (i: number) => {
      const wasOpen = open;
      setOpen(true);
      if (wasOpen) {
        goTo(i);
      } else {
        // espera o painel abrir antes de rolar o trilho
        window.setTimeout(() => goTo(i), reduce ? 0 : 320);
      }
    },
    [open, goTo, reduce]
  );

  const from = reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(30px)" };
  const to = reduce ? { opacity: 1 } : { opacity: 1, transform: "translateY(0px)" };

  return (
    <ExampleCtx.Provider value={setExample}>
    <section className={`portfolio-flows ${interDisplay.variable} ${tasaOrbiter.variable}`} id="ia" aria-labelledby="flows-title">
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

        <button
          type="button"
          className={`flows-toggle ${open ? "is-open" : ""}`}
          aria-expanded={open}
          aria-controls="flows-body"
          onClick={() => setOpen((v) => !v)}
        >
          <span>{open ? t.close : t.open}</span>
          <span className="flows-toggle-icon" aria-hidden="true" />
        </button>
      </motion.div>

      <div className="flows-bar">
        <ul className="flows-chips">
          {FLOWS.map((flow, i) => (
            <li key={flow.title.en}>
              <button
                type="button"
                className={`flows-chip ${open && i === active ? "is-active" : ""}`}
                onClick={() => openAt(i)}
              >
                <span className="flows-chip-n">{String(i + 1).padStart(2, "0")}</span>
                {flow.title[lang]}
              </button>
            </li>
          ))}
        </ul>
        <div className={`flow-controls ${open ? "" : "is-hidden"}`}>
          <button type="button" className="flow-btn" onClick={() => goTo(active - 1)} disabled={!open || active === 0} aria-label={t.prev}>
            ←
          </button>
          <button type="button" className="flow-btn" onClick={() => goTo(active + 1)} disabled={!open || active === total - 1} aria-label={t.next}>
            →
          </button>
        </div>
      </div>

      <div className={`flows-collapse ${open ? "is-open" : ""}`} id="flows-body">
        <div className="flows-collapse-inner" inert={!open}>
          <div
            ref={trackRef}
            className="flow-track"
            tabIndex={0}
            role="region"
            aria-roledescription="carousel"
            aria-label={t.title}
            data-lenis-prevent
          >
            {FLOWS.map((flow, i) => (
              <FlowSlide key={flow.title.en} flow={flow} index={i} total={total} lang={lang} active={open && i === active} />
            ))}
          </div>

          <div className="flow-dots" aria-hidden="true">
            {FLOWS.map((flow, i) => (
              <span key={flow.title.en} className={`flow-dot ${i === active ? "is-active" : ""}`} />
            ))}
          </div>
        </div>
      </div>
    </section>
    <ExampleLightbox ex={example} lang={lang} onClose={closeExample} />
    </ExampleCtx.Provider>
  );
}
