import type { Metadata } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

const SITE = "https://www.joaomarceio.com.br";
// Título e descrição em português, como a página. Proposta: confirmar o texto com o João antes do merge.
const TITULO = "©JOÃO MARCELO | Designer gráfico e diretor criativo";
const DESCRICAO =
  "Portfólio de João Marcelo, designer gráfico e diretor criativo: identidade visual, direção de arte, campanhas, UX/UI, landing pages e apresentações B2B.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITULO,
  description: DESCRICAO,
  alternates: { canonical: "/" },
  icons: {
    icon: "/favicon.svg?v=2",
    shortcut: "/favicon.svg?v=2",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: TITULO,
    description: DESCRICAO,
    url: SITE,
    siteName: "João Marcelo",
    images: [
      {
        url: "/og-image-v2.jpg",
        width: 2400,
        height: 1260,
        alt: "Portfólio de João Marcelo",
      },
    ],
    locale: "pt_BR",
    alternateLocale: ["en_US"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITULO,
    description: DESCRICAO,
    images: ["/og-image-v2.jpg"],
  },
};

// Dados estruturados: só o que já está publicado no site.
const pessoa = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "João Marcelo",
  jobTitle: "Designer gráfico e diretor criativo",
  url: SITE,
  image: `${SITE}/joaomarcelo-profile.jpg`,
  worksFor: { "@type": "Organization", name: "GGEZ Media" },
  sameAs: [
    "https://www.behance.net/joaoxmarcelo",
    "https://www.instagram.com/joaomarceio/",
    "https://www.linkedin.com/in/jmsantospoli/",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(pessoa) }}
        />
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
