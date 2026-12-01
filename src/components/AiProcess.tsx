'use client';

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import "./ai-process.css";

type Lang = 'pt' | 'en';

const copy = {
  pt: {
    eyebrow: "Processo",
    title: "IA no processo",
    lead: "Uso IA na produção, ligada às ferramentas com que já trabalho. A direção e o que vai para o cliente são decisão minha.",
    see: "Ver no projeto",
    seeLinkedin: "Ver no LinkedIn",
    cards: {
      motion: {
        tag: "Motion",
        title: "Motion por código",
        text: "Escrevo o brief e dirijo animações feitas em código, com render automático. Testo várias versões antes de escolher uma.",
        caption: "BALUARTE, peça Construção",
      },
      tools: {
        tag: "3D",
        title: "After Effects e Blender por script",
        text: "Conecto a IA aos programas de produção. A animação acontece dentro deles, sem vídeo gerado por IA.",
        caption: "BALUARTE, cartões 3D no After Effects",
      },
      rules: {
        tag: "Regras",
        title: "Regras para a IA",
        text: "Escrevo as regras que a IA segue quando trabalha sozinha. Meus posts no LinkedIn saem de um sistema assim.",
        items: [
          "Nome, número e data só da fonte",
          "Revisão do texto antes de sair",
          "Na dúvida, não publica e avisa",
        ],
      },
      sites: {
        tag: "Sites",
        title: "Sites feitos com IA",
        text: "Faço sites do início ao fim com IA. Este é um deles.",
      },
    },
  },
  en: {
    eyebrow: "Process",
    title: "AI in the process",
    lead: "I use AI in production, connected to the tools I already work with. Direction, and what goes to the client, are my call.",
    see: "See the project",
    seeLinkedin: "See it on LinkedIn",
    cards: {
      motion: {
        tag: "Motion",
        title: "Code-driven motion",
        text: "I write the brief and direct animations built in code, rendered automatically. I test several versions before picking one.",
        caption: "BALUARTE, Construção piece",
      },
      tools: {
        tag: "3D",
        title: "After Effects and Blender through scripts",
        text: "I connect AI to the production software. The animation is built inside it, with no AI-generated video.",
        caption: "BALUARTE, 3D business cards in After Effects",
      },
      rules: {
        tag: "Rules",
        title: "Rules for AI",
        text: "I write the rules AI follows when it works on its own. My LinkedIn posts come out of a system like that.",
        items: [
          "Names, numbers and dates only from the source",
          "Copy review before it goes out",
          "When in doubt, hold it and flag it",
        ],
      },
      sites: {
        tag: "Sites",
        title: "Sites built with AI",
        text: "I build websites start to finish with AI. This is one of them.",
      },
    },
  },
};

// Mesmo spring da seção "Sobre mim", para a página ter um só ritmo de entrada.
const enterSpring = { type: "spring" as const, stiffness: 50, damping: 15 };

/** Marca o elemento como visível uma vez, quando entra na tela. */
function useSeenOnce<T extends Element>(threshold = 0.4) {
  const ref = useRef<T>(null);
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
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen, threshold]);
  return { ref, seen };
}

/** Vídeo em loop que só toca quando está na tela. Com movimento reduzido, fica parado no pôster. */
function LoopVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const video = ref.current;
    if (!video || reduce) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(video);
    return () => io.disconnect();
  }, [reduce]);
  return (
    <video
      ref={ref}
      className="ai-card-video"
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
    />
  );
}

function RulesChecklist({ items }: { items: string[] }) {
  const { ref, seen } = useSeenOnce<HTMLUListElement>(0.6);
  return (
    <ul ref={ref} className={`ai-rules ${seen ? "is-on" : ""}`}>
      {items.map((item, i) => (
        <li key={item} style={{ ["--i" as string]: i }}>
          <span className="ai-rules-box" aria-hidden="true">
            <svg viewBox="0 0 16 16">
              <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
            </svg>
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function MiniBrowser() {
  const { ref, seen } = useSeenOnce<HTMLDivElement>(0.6);
  return (
    <div ref={ref} className={`ai-browser ${seen ? "is-on" : ""}`} aria-hidden="true">
      <div className="ai-browser-bar">
        <span className="ai-browser-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="ai-browser-url">
          <span className="ai-browser-url-text">joaomarceio.com.br</span>
          <span className="ai-browser-caret" />
        </span>
      </div>
      <div className="ai-browser-page">
        <img src="/og-image-v2.jpg" alt="" loading="lazy" />
      </div>
    </div>
  );
}

/**
 * Abre um projeto da vitrine pelo link direto (#slug). Sobe primeiro até a vitrine:
 * se o painel abrisse com a página parada aqui embaixo, a galeria cresceria acima
 * e a pessoa cairia no meio dela.
 */
function openProject(event: React.MouseEvent<HTMLAnchorElement>, hash: string) {
  event.preventDefault();
  document.querySelector("#work")?.scrollIntoView({ behavior: "auto", block: "start" });
  if (window.location.hash === hash) {
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }
  window.location.hash = hash;
}

export default function AiProcess({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const reduce = useReducedMotion();
  const from = reduce
    ? { opacity: 0 }
    : { opacity: 0, transform: "translateY(30px)" };
  const to = reduce ? { opacity: 1 } : { opacity: 1, transform: "translateY(0px)" };

  const cards = [
    {
      key: "motion",
      ...t.cards.motion,
      media: (
        <LoopVideo
          src="/PROJECTS/branding_guidelines/baluarte/03.mp4"
          poster="/ia/construcao-poster.jpg"
          label={t.cards.motion.caption}
        />
      ),
      caption: t.cards.motion.caption,
      link: { href: "#baluarte", label: t.see },
    },
    {
      key: "tools",
      ...t.cards.tools,
      media: (
        <LoopVideo
          src="/PROJECTS/branding_guidelines/baluarte/06.mp4"
          poster="/ia/cartoes-poster.jpg"
          label={t.cards.tools.caption}
        />
      ),
      caption: t.cards.tools.caption,
      link: { href: "#baluarte", label: t.see },
    },
    {
      key: "rules",
      ...t.cards.rules,
      media: <RulesChecklist items={t.cards.rules.items} />,
      link: {
        href: "https://www.linkedin.com/in/jmsantospoli/",
        label: t.seeLinkedin,
        external: true,
      },
    },
    {
      key: "sites",
      ...t.cards.sites,
      media: <MiniBrowser />,
    },
  ];

  return (
    <section className="portfolio-ai" id="ia" aria-labelledby="ai-title">
      <div className="portfolio-ai-container">
        <motion.header
          className="portfolio-ai-head"
          initial={from}
          whileInView={to}
          viewport={{ once: true, margin: "-10%" }}
          transition={enterSpring}
        >
          <span className="portfolio-ai-eyebrow">{t.eyebrow}</span>
          <h2 className="portfolio-ai-title" id="ai-title">{t.title}</h2>
          <p className="portfolio-ai-lead">{t.lead}</p>
        </motion.header>

        <div className="portfolio-ai-grid">
          {cards.map((card, i) => (
            <motion.article
              className="ai-card"
              key={card.key}
              initial={from}
              whileInView={to}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ ...enterSpring, delay: 0.08 * i }}
            >
              <div className="ai-card-media">{card.media}</div>
              <div className="ai-card-body">
                <span className="ai-card-tag">{card.tag}</span>
                <h3 className="ai-card-title">{card.title}</h3>
                <p className="ai-card-text">{card.text}</p>
                {"caption" in card && card.caption ? (
                  <p className="ai-card-caption">{card.caption}</p>
                ) : null}
                {"link" in card && card.link ? (
                  <a
                    className="ai-card-link"
                    href={card.link.href}
                    {...("external" in card.link && card.link.external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : { onClick: (e: React.MouseEvent<HTMLAnchorElement>) => openProject(e, card.link!.href) })}
                  >
                    {card.link.label}
                    <span aria-hidden="true">→</span>
                  </a>
                ) : null}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
