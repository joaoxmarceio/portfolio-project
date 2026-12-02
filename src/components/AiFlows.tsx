'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { createPortal } from "react-dom";
import localFont from "next/font/local";
import { min } from "../lib/min";
import { LOGOS } from "./ai-logos";
import "./ai-flows.css";

// TASA Orbiter (SIL OFL 1.1, licença em ./fonts/TASAOrbiter-OFL.txt): única fonte da seção
const tasaOrbiter = localFont({
  src: "./fonts/TASAOrbiter-VariableFont_wght.ttf",
  weight: "400 800",
  variable: "--font-tasa-orbiter",
  display: "swap",
});

type Lang = 'pt' | 'en';
type Kind = 'me' | 'ai' | 'tool';
type Side = 'left' | 'right' | 'top' | 'bottom';
type T = { pt: string; en: string };
const L = (pt: string, en: string): T => ({ pt, en });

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

type GNode = {
  id: string;
  lane: string;
  row: number;
  col: number;
  kind: Kind;
  // [tipo, título, linha de apoio, ...detalhes]
  text: { pt: string[]; en: string[] };
  chips?: string[];
  frames?: boolean;
  badge?: T;
  example?: Example;
};
type GEdge = { from: string; to: string; label?: T; loop?: boolean; exit?: Side; enter?: Side };
// Regra real que a IA segue, ou registro real de uma execução
type Note = {
  id: string;
  kind: 'rule' | 'log';
  anchor: string;
  row: number;
  col: number;
  span?: number;
  file: T;
  lines: { pt: string[]; en: string[] };
  result?: T;
};
type Flow = {
  title: T;
  text: T;
  lanes: { id: string; label: T }[];
  nodes: GNode[];
  edges: GEdge[];
  notes?: Note[];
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
      { id: "brief", lane: "me", row: 1, col: 1, kind: "me", chips: ["markdown"], text: { pt: ["Entrada", "Brief", "skill brief-motion", "formato, ritmo e saída"], en: ["Input", "Brief", "brief-motion skill", "format, pace, output"] } },
      { id: "claude", lane: "ai", row: 1, col: 2, kind: "ai", chips: ["claude"], text: { pt: ["Agente", "Claude Code", "escreve a cena", "ajusta a cada rodada"], en: ["Agent", "Claude Code", "writes the scene", "adjusts each round"] } },
      { id: "cena", lane: "local", row: 1, col: 3, kind: "tool", chips: ["html", "svg", "gsap"], text: { pt: ["Cena", "Cena em código", "timeline em código", "conferência automática"], en: ["Scene", "Scene in code", "timeline in code", "automated checks"] } },
      { id: "render", lane: "local", row: 2, col: 3, kind: "tool", frames: true, chips: ["playwright", "ffmpeg", "node"], text: { pt: ["Render", "Render das variações", "render.mjs", "quadros → vídeo"], en: ["Render", "Variation render", "render.mjs", "frames → video"] } },
      { id: "prancha", lane: "me", row: 1, col: 4, kind: "me", badge: L("Recomendada: A", "Recommended: A"), example: { kind: "img", src: "/ia/construcao-prancha-AB.png", file: "construcao-prancha-AB.png", caption: L("Prancha A/B real da peça Construção, da BALUARTE: quadros do próprio motor, com a opção recomendada marcada.", "The real A/B board for BALUARTE's Construção piece: frames from the engine itself, with the recommended option marked.") }, text: { pt: ["Decisão", "Prancha A/B", "comparo as variações"], en: ["Decision", "A/B board", "I compare variations"] } },
      { id: "entrega", lane: "local", row: 2, col: 4, kind: "tool", example: { kind: "video", src: "/PROJECTS/branding_guidelines/baluarte/03.mp4", poster: "/ia/construcao-poster.jpg", file: "BALUARTE-construcao.mp4", caption: L("Peça final: Construção, da BALUARTE, renderizada pelo motor.", "Final piece: BALUARTE's Construção, rendered by the engine.") }, text: { pt: ["Saída", "Entrega", "MP4 1920×1080", "MOV com alfa"], en: ["Output", "Delivery", "MP4 1920×1080", "MOV with alpha"] } },
    ],
    edges: [
      { from: "brief", to: "claude", label: L("brief.md", "brief.md") },
      { from: "claude", to: "cena", label: L("código", "code") },
      { from: "cena", to: "render", label: L("cena", "scene") },
      { from: "render", to: "prancha", label: L("variações", "variants") },
      { from: "prancha", to: "entrega", label: L("aprovada", "approved") },
      { from: "prancha", to: "claude", label: L("ajuste", "changes"), loop: true },
    ],
    notes: [
      {
        id: "regra-motion", kind: "rule", anchor: "claude", row: 2, col: 1, span: 2,
        file: L("CLAUDE.md da pasta de motion", "CLAUDE.md in the motion folder (translated)"),
        lines: {
          pt: ["Direção visual se decide olhando: prancha com 2 ou 3 opções renderizadas com o texto real, com uma recomendada.", "Render longo só depois de prévia curta aprovada."],
          en: ["Visual direction is decided by looking: a board with 2 or 3 options rendered with the real copy, one of them recommended.", "Long renders only after a short preview is approved."],
        },
      },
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
      { id: "pedido", lane: "me", row: 2, col: 1, kind: "me", text: { pt: ["Entrada", "Pedido", "o que a cena precisa", "referência e formato"], en: ["Input", "Request", "what the scene needs", "reference and format"] } },
      { id: "claude", lane: "ai", row: 2, col: 2, kind: "ai", chips: ["claude"], text: { pt: ["Agente", "Claude Code", "escreve o script", "um por programa"], en: ["Agent", "Claude Code", "writes the script", "one per program"] } },
      { id: "ae", lane: "ae", row: 1, col: 3, kind: "tool", chips: ["ae", "js"], text: { pt: ["Ponte", "After Effects", "ponte.jsx roda dentro do AE", "executa o que chega", "camadas, câmera, 3D", "blur na comp de saída"], en: ["Bridge", "After Effects", "ponte.jsx runs inside AE", "executes what arrives", "layers, camera, 3D", "blur on the output comp"] } },
      { id: "bl", lane: "bl", row: 3, col: 3, kind: "tool", chips: ["blender", "mcp", "python"], text: { pt: ["Ponte", "Blender", "MCP executa Python (bpy)", "lê a cena e responde", "objetos e materiais por script"], en: ["Bridge", "Blender", "MCP runs Python (bpy)", "reads the scene back", "objects and materials by script"] } },
      { id: "revisao", lane: "me", row: 2, col: 4, kind: "me", example: { kind: "img", src: "/ia/cartoes-3d-folha.png", file: "cartoes-3d-folha.png", caption: L("Folha de quadros da prévia dos cartões 3D da BALUARTE, usada na revisão.", "Frame sheet from the BALUARTE 3D business card preview, used in review.") }, text: { pt: ["Decisão", "Revisão", "confiro no programa"], en: ["Decision", "Review", "I check it in the app"] } },
      { id: "renderae", lane: "ae", row: 1, col: 5, kind: "tool", chips: ["ae"], example: { kind: "video", src: "/PROJECTS/branding_guidelines/baluarte/06.mp4", poster: "/ia/cartoes-3d-poster.jpg", file: "BALUARTE-cartoes-3D.mp4", caption: L("Render final dos cartões 3D da BALUARTE no After Effects.", "Final render of the BALUARTE 3D business cards in After Effects.") }, text: { pt: ["Saída", "Render AE", "do próprio programa"], en: ["Output", "AE render", "from the app itself"] } },
      { id: "renderbl", lane: "bl", row: 3, col: 5, kind: "tool", chips: ["blender"], text: { pt: ["Saída", "Render Blender", "Cycles com OPTIX"], en: ["Output", "Blender render", "Cycles with OPTIX"] } },
    ],
    edges: [
      { from: "pedido", to: "claude", label: L("pedido", "request") },
      { from: "claude", to: "ae", label: L(".jsx", ".jsx"), exit: "top", enter: "left" },
      { from: "claude", to: "bl", label: L("Python", "Python"), exit: "bottom", enter: "left" },
      { from: "ae", to: "revisao", exit: "right", enter: "top" },
      { from: "bl", to: "revisao", exit: "right", enter: "bottom" },
      { from: "revisao", to: "renderae", label: L("ok", "ok") },
      { from: "revisao", to: "renderbl", label: L("ok", "ok") },
      { from: "revisao", to: "claude", label: L("correção", "fixes"), loop: true, exit: "left", enter: "right" },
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
      { id: "radar", lane: "srv", row: 1, col: 1, kind: "tool", chips: ["cron", "groq"], text: { pt: ["Gatilho", "Radar", "cron-job.org, 8h", "Groq ranqueia notícias"], en: ["Trigger", "Radar", "cron-job.org, 8am", "Groq ranks the news"] } },
      { id: "rotina", lane: "ai", row: 1, col: 2, kind: "ai", chips: ["claude"], text: { pt: ["Agente", "Rotina na nuvem", "Claude, 9h35 e 15h", "segue ROTINA.md"], en: ["Agent", "Cloud routine", "Claude, 9:35 and 3pm", "follows ROTINA.md"] } },
      { id: "checagem", lane: "ai", row: 1, col: 3, kind: "ai", chips: ["python"], text: { pt: ["Checagem", "Regras + scanners", "fato só da fonte", "revisão do texto"], en: ["Checks", "Rules + scanners", "facts only from source", "copy review"] } },
      { id: "fila", lane: "srv", row: 2, col: 3, kind: "tool", chips: ["github"], text: { pt: ["Dados", "Branch dados", "fila/ e relatorios/"], en: ["Data", "dados branch", "fila/ and relatorios/"] } },
      { id: "bot", lane: "ext", row: 2, col: 4, kind: "tool", chips: ["telegram", "vercel"], text: { pt: ["Aviso", "Bot no Telegram", "avisa antes de sair"], en: ["Notice", "Telegram bot", "warns before posting"] } },
      { id: "veto", lane: "me", row: 1, col: 4, kind: "me", text: { pt: ["Decisão", "Veto", "publicar, cancelar", "ou /pausar"], en: ["Decision", "Veto", "publish, cancel", "or /pausar"] } },
      { id: "linkedin", lane: "ext", row: 1, col: 5, kind: "tool", chips: ["linkedin"], example: { kind: "img", src: "/ia/zetta-post-1.jpg", file: "zetta-1.jpg", position: "100% 62%", caption: L("Primeiro slide do carrossel da Zetta, o primeiro post do sistema, publicado em 12/11/2026.", "First slide of the Zetta carousel, the system's first post, published on 11/12/2026.") }, text: { pt: ["Saída", "API do LinkedIn", "10h30 e 17h", "imagem ou PDF"], en: ["Output", "LinkedIn API", "10:30am and 5pm", "image or PDF"] } },
    ],
    edges: [
      { from: "radar", to: "rotina", label: L("pauta", "topic") },
      { from: "rotina", to: "checagem", label: L("rascunho", "draft") },
      { from: "checagem", to: "fila", label: L("post.json", "post.json") },
      { from: "fila", to: "bot", label: L("aviso", "notice") },
      { from: "bot", to: "veto" },
      { from: "veto", to: "linkedin", label: L("publica", "publish") },
    ],
    notes: [
      {
        id: "regra-rotina", kind: "rule", anchor: "rotina", row: 2, col: 1, span: 2,
        file: L("ROTINA.md", "ROTINA.md (translated)"),
        lines: {
          pt: ["Você roda sozinha na nuvem e ninguém vai responder perguntas: decida pelas regras e, na dúvida, não ponha o post na fila e explique no relatório."],
          en: ["You run on your own in the cloud and nobody will answer questions: decide by the rules and, when in doubt, keep the post out of the queue and explain it in the report."],
        },
      },
      {
        id: "registro-rotina", kind: "log", anchor: "fila", row: 3, col: 3, span: 3,
        file: L("rotina portfólio · 30/11/2026", "portfolio routine · 11/30/2026 (translated)"),
        lines: {
          pt: [
            "nenhum post da tarde na fila",
            "projeto: Moirarte · tema: os cinco grafismos",
            "carrossel de 6 slides (PDF)",
            "copy_scan e structural_scan: limpos",
            "fatos só da página do manual e da descrição",
          ],
          en: [
            "no afternoon post in the queue",
            "project: Moirarte · topic: the five graphic elements",
            "6-slide carousel (PDF)",
            "copy_scan and structural_scan: clean",
            "facts only from the guidelines page and the description",
          ],
        },
        result: L("1 post na fila", "1 post in the queue"),
      },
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
      { id: "tarefa", lane: "me", row: 1, col: 1, kind: "me", text: { pt: ["Entrada", "Tarefa", "em qualquer projeto"], en: ["Input", "Task", "in any project"] } },
      { id: "claude", lane: "ai", row: 1, col: 2, kind: "ai", chips: ["claude"], text: { pt: ["Agente", "Claude Code", "CLAUDE.md global", "e o do projeto"], en: ["Agent", "Claude Code", "global CLAUDE.md", "and the project's"] } },
      { id: "index", lane: "files", row: 2, col: 2, kind: "tool", chips: ["markdown"], text: { pt: ["Mapa", "00-INDEX.md", "uma linha por nota"], en: ["Map", "00-INDEX.md", "one line per note"] } },
      { id: "notas", lane: "files", row: 2, col: 3, kind: "tool", chips: ["obsidian"], example: { kind: "img", src: "/ia/vault-grafo.jpg", file: "grafo-do-vault", position: "45% 50%", caption: L("O grafo do vault no Obsidian: cada ponto é uma nota, a forma diz o tipo (projeto, decisão, reunião, pesquisa) e a cor diz a área.", "The vault graph in Obsidian: each point is a note, the shape shows its type (project, decision, meeting, research) and the color shows its area.") }, text: { pt: ["Contexto", "Notas do projeto", "regras, decisões", "pendências"], en: ["Context", "Project notes", "rules, decisions", "open items"] } },
      { id: "trabalho", lane: "ai", row: 1, col: 3, kind: "ai", text: { pt: ["Execução", "Trabalho", "segue as regras", "propõe o que gravar"], en: ["Execution", "Work", "follows the rules", "proposes what to save"] } },
      { id: "aprov", lane: "me", row: 1, col: 4, kind: "me", text: { pt: ["Decisão", "Aprovação", "grava só com OK", "status: rascunho"], en: ["Decision", "Approval", "saves only with OK", "status: draft"] } },
      { id: "vault", lane: "gh", row: 1, col: 5, kind: "tool", chips: ["git", "github"], text: { pt: ["Sync", "vault-claude", "sync a cada 15 min", "lido também na nuvem"], en: ["Sync", "vault-claude", "syncs every 15 min", "also read in the cloud"] } },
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
    notes: [
      {
        id: "regra-vault", kind: "rule", anchor: "aprov", row: 2, col: 4, span: 2,
        file: L("CLAUDE.md global", "global CLAUDE.md (translated)"),
        lines: {
          pt: ["Só grave no vault depois do meu OK.", "Nunca apague uma nota. Se estiver obsoleta, mova para 99-Arquivo."],
          en: ["Only write to the vault after my OK.", "Never delete a note. If it is outdated, move it to 99-Arquivo."],
        },
      },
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
      { id: "pedido", lane: "me", row: 1, col: 1, kind: "me", text: { pt: ["Entrada", "Pedido", "o que muda e por quê"], en: ["Input", "Request", "what changes and why"] } },
      { id: "claude", lane: "ai", row: 1, col: 2, kind: "ai", chips: ["claude", "next"], text: { pt: ["Agente", "Claude Code", "Next.js + React", "testa no navegador"], en: ["Agent", "Claude Code", "Next.js + React", "tests in the browser"] } },
      { id: "build", lane: "repo", row: 2, col: 2, kind: "tool", chips: ["node", "git"], text: { pt: ["Gate", "Build", "npm run build passa", "push na branch"], en: ["Gate", "Build", "npm run build passes", "push to a branch"] } },
      { id: "previa", lane: "vercel", row: 2, col: 3, kind: "tool", chips: ["vercel"], text: { pt: ["Prévia", "Deploy da branch", "link próprio, fora do ar"], en: ["Preview", "Branch deploy", "its own link, not live"] } },
      { id: "revisao", lane: "me", row: 1, col: 3, kind: "me", text: { pt: ["Decisão", "Revisão", "aprovo ou peço ajuste"], en: ["Decision", "Review", "approve or ask for changes"] } },
      { id: "prod", lane: "vercel", row: 1, col: 4, kind: "tool", chips: ["vercel", "github"], example: { kind: "img", src: "/og-image-v2.jpg", file: "joaomarceio.com.br", caption: L("A primeira tela deste site, no ar.", "The first screen of this site, live.") }, text: { pt: ["Produção", "main", "merge com meu OK", "joaomarceio.com.br"], en: ["Production", "main", "merge with my OK", "joaomarceio.com.br"] } },
    ],
    edges: [
      { from: "pedido", to: "claude" },
      { from: "claude", to: "build", label: L("código", "code") },
      { from: "build", to: "previa", label: L("push", "push") },
      { from: "previa", to: "revisao", label: L("link", "link") },
      { from: "revisao", to: "prod", label: L("merge", "merge") },
      { from: "revisao", to: "claude", label: L("ajuste", "changes"), loop: true },
    ],
    notes: [
      {
        id: "regra-site", kind: "rule", anchor: "prod", row: 2, col: 4, span: 1,
        file: L("CLAUDE.md do portfólio", "portfolio CLAUDE.md (translated)"),
        lines: {
          pt: ["Merge em main só com OK do João.", "Nada de dado inventado: números, datas, clientes, depoimentos."],
          en: ["Merge into main only with João's OK.", "No made-up data: numbers, dates, clients, testimonials."],
        },
      },
    ],
    stack: L("Claude Code · Next.js · React · GSAP · Framer Motion · Git · Vercel", "Claude Code · Next.js · React · GSAP · Framer Motion · Git · Vercel"),
    loop: L(
      "Esta seção passou por uma prévia assim antes de ir ao ar.",
      "This section went through a preview like this before going live."
    ),
  },
];

const UI = {
  pt: {
    eyebrow: "Processo",
    title: "IA no processo",
    lead: "Os sistemas que montei para trabalhar com IA, desenhados como funcionam: quem faz cada etapa, por onde os arquivos passam e onde eu decido.",
    legend: { me: "Decisão minha", ai: "IA (Claude)", tool: "Ferramenta (logotipo)" } as Record<Kind, string>,
    flow: "Fluxo",
    back: "Retorno",
    prev: "Fluxo anterior",
    next: "Próximo fluxo",
    stack: "Stack",
    open: "Ver os diagramas",
    close: "Recolher",
    example: "Exemplo real (clique para ampliar)",
    exampleOf: "Exemplo real",
    closeExample: "Fechar",
    myCall: "Decisão minha",
    rule: "Regra real",
    ruleTag: "regra",
    log: "Registro real",
    logTag: "registro",
  },
  en: {
    eyebrow: "Process",
    title: "AI in the process",
    lead: "The systems I built to work with AI, drawn the way they run: who handles each step, where the files go and where I decide.",
    legend: { me: "My call", ai: "AI (Claude)", tool: "Tool (logo)" } as Record<Kind, string>,
    flow: "Flow",
    back: "Feedback loop",
    prev: "Previous flow",
    next: "Next flow",
    stack: "Stack",
    open: "See the diagrams",
    close: "Collapse",
    example: "Real example (click to enlarge)",
    exampleOf: "Real example",
    closeExample: "Close",
    myCall: "My call",
    rule: "Real rule",
    ruleTag: "rule",
    log: "Real log",
    logTag: "log",
  },
};

// Mascote do Claude em voxels (3D feito em CSS): grade de 13 x 9 unidades, vista de frente.
// [x, y, largura, altura, profundidade]
type Vox = [number, number, number, number, number];
const MASCOT_PARTS: Vox[] = [
  [2, 0, 9, 6, 4],   // corpo
  [0, 2, 2, 2, 2],   // braço esquerdo
  [11, 2, 2, 2, 2],  // braço direito
  [2, 6, 1, 3, 2],   // pernas
  [4, 6, 1, 3, 2],
  [8, 6, 1, 3, 2],
  [10, 6, 1, 3, 2],
];
const MASCOT_EYES: [number, number][] = [[3, 1], [9, 1]];

function Mascot({ size }: { size: number }) {
  const u = size / 13;
  return (
    <span className="mascot" style={{ width: size, height: size }} aria-hidden="true">
      <span className="mascot-rig" style={{ width: 13 * u, height: 9 * u }}>
        {MASCOT_PARTS.map(([x, y, w, h, d], i) => {
          const W = w * u, H = h * u, D = d * u;
          return (
            <span key={i} className="vox" style={{ left: x * u, top: y * u, width: W, height: H }}>
              <i className="vox-front" style={{ transform: `translateZ(${D / 2}px)` }} />
              <i className="vox-side" style={{ width: D, left: -D / 2, transform: "rotateY(-90deg)" }} />
              <i className="vox-side is-right" style={{ width: D, left: W - D / 2, transform: "rotateY(90deg)" }} />
              <i className="vox-top" style={{ height: D, top: -D / 2, transform: "rotateX(90deg)" }} />
            </span>
          );
        })}
        {MASCOT_EYES.map(([x, y], i) => (
          <i
            key={`e${i}`}
            className="vox-eye"
            style={{ left: x * u, top: y * u, width: u, height: u, transform: `translateZ(${2 * u + 0.6}px)` }}
          />
        ))}
      </span>
    </span>
  );
}

// Ferramenta: o logotipo da ferramenta principal da etapa; sem ferramenta, um pictograma literal
function ToolIcon({ node }: { node: GNode }) {
  const first = node.chips?.[0];
  if (first && LOGOS[first]) {
    return (
      <span className="gnode-toolicon" aria-hidden="true">
        <LogoChip id={first} />
      </span>
    );
  }
  // arquivo de vídeo (fita com furos), para a entrega do motion
  return (
    <span className="gnode-toolicon is-picto" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <rect x="3.5" y="5" width="17" height="14" rx="2" />
        <path d="M7 5v14M17 5v14M3.5 9.5H7M3.5 14.5H7M17 9.5h3.5M17 14.5h3.5" />
      </svg>
    </span>
  );
}

const enterSpring = { type: "spring" as const, stiffness: 50, damping: 15 };
const PHOTO = "/joaomarcelo-profile.jpg";
const HEAD = 34; // altura do ponto de ligação lateral: o centro do ícone do cartão

type Box = { x: number; y: number; w: number; h: number };
type EdgeGeo = {
  d: string;
  lx: number;
  ly: number;
  showLabel: boolean;
  delay: number;
  loop: boolean;
  arc: boolean;
  ports: [number, number][];
  label?: T;
};
type AttachGeo = { x: number; y1: number; y2: number; delay: number };

/** Ponto da curva cúbica em t = 0,5. */
const mid = (p0: number, p1: number, p2: number, p3: number) => 0.125 * p0 + 0.375 * p1 + 0.375 * p2 + 0.125 * p3;

function port(b: Box, side: Side): [number, number] {
  const hy = Math.min(HEAD, b.h / 2);
  if (side === "left") return [b.x, b.y + hy];
  if (side === "right") return [b.x + b.w, b.y + hy];
  if (side === "top") return [b.x + b.w / 2, b.y];
  return [b.x + b.w / 2, b.y + b.h];
}

/** Ligação em ângulo reto com cantos arredondados. Devolve o caminho e o ponto do rótulo. */
function orth(s: [number, number], sSide: Side, e: [number, number], eSide: Side): { d: string; lx: number; ly: number } {
  const [sx, sy] = s;
  const [ex, ey] = e;
  const R = 12;
  const horizS = sSide === "left" || sSide === "right";
  const horizE = eSide === "left" || eSide === "right";
  const sgn = (v: number) => (v >= 0 ? 1 : -1);
  if (horizS && horizE) {
    if (Math.abs(sy - ey) < 1) return { d: `M ${sx} ${sy} H ${ex}`, lx: (sx + ex) / 2, ly: sy };
    const mx = (sx + ex) / 2;
    const dx = sgn(ex - sx);
    const dy = sgn(ey - sy);
    const r = Math.min(R, Math.abs(ey - sy) / 2, Math.abs(mx - sx));
    return {
      d: `M ${sx} ${sy} H ${mx - r * dx} Q ${mx} ${sy} ${mx} ${sy + r * dy} V ${ey - r * dy} Q ${mx} ${ey} ${mx + r * dx} ${ey} H ${ex}`,
      lx: mx,
      ly: (sy + ey) / 2,
    };
  }
  if (!horizS && !horizE) {
    if (Math.abs(sx - ex) < 1) return { d: `M ${sx} ${sy} V ${ey}`, lx: sx, ly: (sy + ey) / 2 };
    const my = (sy + ey) / 2;
    const dx = sgn(ex - sx);
    const dy = sgn(ey - sy);
    const r = Math.min(R, Math.abs(ex - sx) / 2, Math.abs(my - sy));
    return {
      d: `M ${sx} ${sy} V ${my - r * dy} Q ${sx} ${my} ${sx + r * dx} ${my} H ${ex - r * dx} Q ${ex} ${my} ${ex} ${my + r * dy} V ${ey}`,
      lx: (sx + ex) / 2,
      ly: my,
    };
  }
  if (!horizS && horizE) {
    // sai na vertical, entra na horizontal: um canto em (sx, ey)
    const dx = sgn(ex - sx);
    const dy = sgn(ey - sy);
    const r = Math.min(R, Math.abs(ey - sy), Math.abs(ex - sx));
    return { d: `M ${sx} ${sy} V ${ey - r * dy} Q ${sx} ${ey} ${sx + r * dx} ${ey} H ${ex}`, lx: sx, ly: (sy + ey) / 2 };
  }
  // sai na horizontal, entra na vertical: um canto em (ex, sy)
  const dx = sgn(ex - sx);
  const dy = sgn(ey - sy);
  const r = Math.min(R, Math.abs(ey - sy), Math.abs(ex - sx));
  return { d: `M ${sx} ${sy} H ${ex - r * dx} Q ${ex} ${sy} ${ex} ${sy + r * dy} V ${ey}`, lx: ex, ly: (sy + ey) / 2 };
}

function LogoChip({ id }: { id: string }) {
  const logo = LOGOS[id];
  if (!logo) return null;
  if (logo.text) {
    return (
      <span className="logo is-text" style={{ background: logo.hex, color: logo.fg }} title={logo.title} role="img" aria-label={logo.title}>
        {logo.text}
      </span>
    );
  }
  // marcas pretas viram ícone escuro sobre fundo claro, para não sumir no cartão escuro
  const dark = /^#(0|1)[0-9a-f]{5}$/i.test(logo.hex);
  return (
    <span
      className={`logo ${dark ? "is-light" : ""}`}
      style={dark ? undefined : { background: logo.hex }}
      title={logo.title}
      role="img"
      aria-label={logo.title}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={logo.d} />
      </svg>
    </span>
  );
}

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
          className={`ex-lightbox ${tasaOrbiter.variable}`}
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

function NoteCard({ note, lang, style, noteRef }: {
  note: Note;
  lang: Lang;
  style?: React.CSSProperties;
  noteRef?: (el: HTMLDivElement | null) => void;
}) {
  const t = UI[lang];
  return (
    <div ref={noteRef} className={`gnote gnote-${note.kind}`} style={style}>
      <div className="gnote-head">
        <span className="gnote-kind">{note.kind === "rule" ? t.rule : t.log}</span>
        <span className="gnote-file">{note.file[lang]}</span>
      </div>
      {note.kind === "rule" ? (
        <div className="gnote-quotes">
          {note.lines[lang].map((line) => (
            <q key={line}>{line}</q>
          ))}
        </div>
      ) : (
        <ul className="gnote-log">
          {note.lines[lang].map((line) => (
            <li key={line}>{line}</li>
          ))}
          {note.result ? <li className="is-result">{note.result[lang]}</li> : null}
        </ul>
      )}
    </div>
  );
}

function Graph({ flow, lang, seen }: { flow: Flow; lang: Lang; seen: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const noteRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [vertical, setVertical] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [edges, setEdges] = useState<EdgeGeo[]>([]);
  const [attaches, setAttaches] = useState<AttachGeo[]>([]);
  const markerId = `arrow-${flow.title.en.replace(/[^a-z]/gi, "")}`;
  const notes = flow.notes ?? [];
  const cols = Math.max(...flow.nodes.map((n) => n.col), ...notes.map((n) => n.col + (n.span ?? 1) - 1));
  const rows = Math.max(...flow.nodes.map((n) => n.row), ...notes.map((n) => n.row));
  const t = UI[lang];

  // Ordem de leitura (e numeração das etapas): coluna, depois linha
  const ordered = [...flow.nodes].sort((a, b) => a.col - b.col || a.row - b.row);
  const stepOf = (id: string) => ordered.findIndex((n) => n.id === id) + 1;

  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const isVertical = wrap.clientWidth < 720;
    setVertical(isVertical);
    setSize({ w: wrap.clientWidth, h: wrap.clientHeight });

    const box = (el: HTMLDivElement | null | undefined): Box | null =>
      el ? { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight } : null;
    const order = (id: string) => ordered.findIndex((n) => n.id === id);
    const nodeById = (id: string) => flow.nodes.find((n) => n.id === id)!;

    const geos: EdgeGeo[] = [];
    for (const e of flow.edges) {
      const a = box(nodeRefs.current[e.from]);
      const b = box(nodeRefs.current[e.to]);
      if (!a || !b) continue;
      const na = nodeById(e.from);
      const nb = nodeById(e.to);
      const delay = 150 + na.col * 90;

      if (!isVertical) {
        if (e.loop && !e.exit) {
          // Retorno: arco tracejado por cima dos cartões
          const sx = a.x + a.w / 2, sy = a.y;
          const ex = b.x + b.w / 2, ey = b.y;
          const top = Math.min(sy, ey) - 64;
          geos.push({
            d: `M ${sx} ${sy} C ${sx} ${top} ${ex} ${top} ${ex} ${ey}`,
            lx: mid(sx, sx, ex, ex), ly: mid(sy, top, top, ey),
            showLabel: !!e.label, delay, loop: true, arc: true, ports: [], label: e.label,
          });
          continue;
        }
        let exit = e.exit, enter = e.enter;
        if (!exit || !enter) {
          if (na.row === nb.row) { exit = na.col < nb.col ? "right" : "left"; enter = na.col < nb.col ? "left" : "right"; }
          else if (na.col === nb.col) { exit = na.row < nb.row ? "bottom" : "top"; enter = na.row < nb.row ? "top" : "bottom"; }
          else { exit = "right"; enter = "left"; }
        }
        const s = port(a, exit);
        const t2 = port(b, enter);
        const g = orth(s, exit, t2, enter);
        geos.push({ ...g, showLabel: !!e.label, delay, loop: !!e.loop, arc: false, ports: e.loop ? [s] : [s, t2], label: e.label });
      } else {
        const oa = order(e.from);
        const ob = order(e.to);
        let sx: number, sy: number, ex: number, ey: number, c1x: number, c1y: number, c2x: number, c2y: number;
        let showLabel = true;
        if (!e.loop && ob === oa + 1) {
          sx = a.x + a.w / 2; sy = a.y + a.h;
          ex = b.x + b.w / 2; ey = b.y;
          const dy = (ey - sy) / 2;
          c1x = sx; c1y = sy + dy; c2x = ex; c2y = ey - dy;
        } else if (!e.loop && ob > oa) {
          // pula etapas: contorna pela esquerda
          sx = a.x; sy = a.y + HEAD;
          ex = b.x; ey = b.y + HEAD;
          c1x = sx - 22; c1y = sy; c2x = ex - 22; c2y = ey;
          showLabel = false;
        } else {
          // retorno ou volta: contorna pela direita
          sx = a.x + a.w; sy = a.y + HEAD;
          ex = b.x + b.w; ey = b.y + HEAD;
          c1x = sx + 22; c1y = sy; c2x = ex + 22; c2y = ey;
          showLabel = false;
        }
        geos.push({
          d: `M ${sx} ${sy} C ${c1x} ${c1y} ${c2x} ${c2y} ${ex} ${ey}`,
          lx: mid(sx, c1x, c2x, ex), ly: mid(sy, c1y, c2y, ey),
          showLabel: showLabel && !!e.label, delay, loop: !!e.loop, arc: !!e.loop,
          ports: e.loop ? [] : [[sx, sy], [ex, ey]], label: e.label,
        });
      }
    }
    setEdges(geos);

    // Linha pontilhada que prende a regra ou o registro à etapa
    const att: AttachGeo[] = [];
    if (!isVertical) {
      for (const n of notes) {
        const a = box(nodeRefs.current[n.anchor]);
        const b = box(noteRefs.current[n.id]);
        if (!a || !b) continue;
        const x = Math.min(Math.max(a.x + a.w / 2, b.x + 24), b.x + b.w - 24);
        att.push({ x, y1: a.y + a.h, y2: b.y, delay: 400 + nodeById(n.anchor).col * 90 });
      }
    }
    setAttaches(att);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flow, lang]);

  useLayoutEffect(() => {
    measure();
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(wrap);
    // fontes e imagens carregam depois e mudam a altura dos cartões
    if (document.fonts?.ready) document.fonts.ready.then(() => measure());
    return () => ro.disconnect();
  }, [measure]);

  // Depois de trocar entre horizontal e vertical, o layout muda: mede de novo
  useEffect(() => {
    const id = requestAnimationFrame(() => measure());
    return () => cancelAnimationFrame(id);
  }, [vertical, measure]);

  const renderNode = (node: GNode) => {
    const [type, title, sub, ...details] = node.text[lang];
    const lane = flow.lanes.find((l) => l.id === node.lane)!;
    const tags = notes.filter((n) => n.anchor === node.id);
    return (
      <div
        key={node.id}
        ref={(el) => { nodeRefs.current[node.id] = el; }}
        className={`gnode gnode-${node.kind}`}
        style={
          vertical
            ? { ["--c" as string]: node.col }
            : { gridRow: node.row, gridColumn: node.col, ["--c" as string]: node.col }
        }
      >
        <div className="gnode-top">
          {node.kind === "me" ? (
            <img className="gnode-avatar" src={min(PHOTO)} alt="" loading="lazy" />
          ) : node.kind === "ai" ? (
            <Mascot size={34} />
          ) : (
            <ToolIcon node={node} />
          )}
          <div className="gnode-titles">
            <span className="gnode-lane">{lane.label[lang]}</span>
            <span className="gnode-title">{title}</span>
            {sub ? <span className="gnode-sub">{sub}</span> : null}
          </div>
          <span className="gnode-meta">{String(stepOf(node.id)).padStart(2, "0")}</span>
        </div>

        {node.kind === "me" || node.badge || node.chips?.length || tags.length ? (
          <div className="gnode-row">
            <span className="visually-hidden">{type}. </span>
            {node.kind === "me" ? <span className="pill pill-me">{t.myCall}</span> : null}
            {node.badge ? <span className="pill pill-badge">{node.badge[lang]}</span> : null}
            {node.chips?.length ? (
              <span className="gnode-chips">
                <span className="pill pill-stack">{t.stack}</span>
                {node.chips.map((c) => (
                  <LogoChip key={c} id={c} />
                ))}
              </span>
            ) : null}
            {tags.map((n) => (
              <span key={n.id} className={`pill pill-${n.kind}`}>
                {n.kind === "rule" ? t.ruleTag : t.logTag} ↓
              </span>
            ))}
          </div>
        ) : null}

        {node.frames ? (
          <div className="gnode-frames" aria-hidden="true">
            <i /><i /><i className="is-pick" /><i />
          </div>
        ) : null}

        {details.length ? <p className="gnode-details">{details.join(" · ")}</p> : null}
        {node.example ? <NodeExample ex={node.example} lang={lang} /> : null}
      </div>
    );
  };

  return (
    <div className={`graph ${vertical ? "is-vertical" : ""} ${seen ? "is-seen" : ""}`}>
      <div
        ref={wrapRef}
        className="graph-canvas"
        style={{ ["--cols" as string]: cols, ["--rows" as string]: rows }}
      >
        {(vertical ? ordered : flow.nodes).map(renderNode)}

        {notes.map((note) => (
          <NoteCard
            key={note.id}
            note={note}
            lang={lang}
            noteRef={(el) => { noteRefs.current[note.id] = el; }}
            style={
              vertical
                ? undefined
                : { gridRow: note.row, gridColumn: `${note.col} / span ${note.span ?? 1}`, ["--c" as string]: note.col }
            }
          />
        ))}

        <svg className="graph-edges" width={size.w} height={size.h} viewBox={`0 0 ${size.w || 1} ${size.h || 1}`} aria-hidden="true">
          <defs>
            <marker id={markerId} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 8 4 L 0 8 z" className="graph-arrow" />
            </marker>
          </defs>
          {attaches.map((a, i) => (
            <line key={`a${i}`} className="edge-attach" x1={a.x} y1={a.y1} x2={a.x} y2={a.y2} style={{ ["--d" as string]: `${a.delay}ms` }} />
          ))}
          {edges.map((g, i) => (
            <g key={i} className={`edge ${g.loop ? "edge-loop" : ""}`} style={{ ["--d" as string]: `${g.delay}ms` }}>
              {g.loop ? (
                <path className="edge-line" d={g.d} markerEnd={`url(#${markerId})`} />
              ) : (
                <path className="edge-line" d={g.d} pathLength={1} />
              )}
              <path className="edge-flow" d={g.d} pathLength={100} />
              {g.ports.map(([x, y], j) => (
                <circle key={j} className="edge-port" cx={x} cy={y} r={4} />
              ))}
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

      <ul className="graph-legend">
        <li>
          <img className="legend-avatar" src={min(PHOTO)} alt="" loading="lazy" />
          {t.legend.me}
        </li>
        <li>
          <Mascot size={18} />
          {t.legend.ai}
        </li>
        <li>
          <span className="legend-glyph" aria-hidden="true" />
          {t.legend.tool}
        </li>
        <li>
          <span className="legend-line" aria-hidden="true" />
          {t.flow}
        </li>
        <li>
          <span className="legend-line is-loop" aria-hidden="true" />
          {t.back}
        </li>
        {flow.nodes.some((n) => n.example) ? (
          <li>
            <span className="legend-ex" aria-hidden="true" />
            {t.example}
          </li>
        ) : null}
        {notes.some((n) => n.kind === "rule") ? (
          <li>
            <span className="legend-rule" aria-hidden="true" />
            {t.rule}
          </li>
        ) : null}
        {notes.some((n) => n.kind === "log") ? (
          <li>
            <span className="legend-log" aria-hidden="true" />
            {t.log}
          </li>
        ) : null}
      </ul>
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
      // anima quando o topo do quadro passa de 80% da altura da tela (os quadros podem ser bem altos)
      { threshold: 0, rootMargin: "0px 0px -20% 0px" }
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

  // Link direto: joaomarceio.com.br/#ia abre a seção já nos diagramas; #ia-1 a #ia-5 abre no fluxo escolhido
  useEffect(() => {
    const timers: number[] = [];
    const fromHash = () => {
      const m = window.location.hash.match(/^#ia(?:-(\d))?$/i);
      if (!m) return;
      const i = m[1] ? Math.min(Math.max(Number(m[1]) - 1, 0), total - 1) : 0;
      setOpen(true);
      userMoved = false;
      const align = () => {
        if (userMoved) return;
        const section = document.getElementById("ia");
        if (!section) return;
        const top = section.getBoundingClientRect().top;
        if (Math.abs(top) < 4) return;
        const lenis = (window as any).__lenis;
        if (lenis?.scrollTo) lenis.scrollTo(top + window.scrollY, { immediate: true, force: true });
        else window.scrollTo({ top: top + window.scrollY, behavior: "auto" });
      };
      timers.push(window.setTimeout(() => { align(); goTo(i); }, reduce ? 0 : 380));
      // imagens acima da seção terminam de carregar depois e empurram a página: realinha enquanto a pessoa não rolar
      [1100, 2200, 3600].forEach((ms) => timers.push(window.setTimeout(align, ms)));
    };
    let userMoved = false;
    const markUser = () => { userMoved = true; };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    window.addEventListener("wheel", markUser, { passive: true });
    window.addEventListener("touchstart", markUser, { passive: true });
    window.addEventListener("keydown", markUser);
    return () => {
      window.removeEventListener("hashchange", fromHash);
      window.removeEventListener("wheel", markUser);
      window.removeEventListener("touchstart", markUser);
      window.removeEventListener("keydown", markUser);
      timers.forEach((t) => window.clearTimeout(t));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const from = reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(30px)" };
  const to = reduce ? { opacity: 1 } : { opacity: 1, transform: "translateY(0px)" };

  return (
    <ExampleCtx.Provider value={setExample}>
    <section className={`portfolio-flows ${tasaOrbiter.variable}`} id="ia" aria-labelledby="flows-title">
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
