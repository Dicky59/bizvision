import type { Metadata } from "next";
import AuditPageShell from "@/components/ai-audit/AuditPageShell";
import { fiContent } from "./content";

const title = "Ilmainen tekoälyauditointi | BizVision";
const description =
  "Ilmainen 20–30 minuutin auditointi, joka selvittää mihin yrityksesi hukkaa aikaa työhön, jonka tekoäly voisi hoitaa — ja mitä sen korjaaminen vaatisi.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/ai-audit",
    languages: { fi: "/ai-audit", en: "/ai-audit/en", "x-default": "/ai-audit" },
  },
  openGraph: {
    title,
    description,
    url: "/ai-audit",
    siteName: "BizVision",
    type: "website",
    locale: "fi_FI",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "BizVision" }],
  },
  twitter: { title, description },
};

export default function AiAuditPage() {
  return <AuditPageShell content={fiContent} lang="fi" />;
}
