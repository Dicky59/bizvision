import type { Metadata } from "next";
import AuditPageShell from "@/components/ai-audit/AuditPageShell";
import { enContent } from "../content";

const title = "Free AI Audit | BizVision";
const description =
  "A free 20-30 minute audit to find where your business is losing time to work AI could handle, and what it would take to fix it.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/ai-audit/en",
    languages: { en: "/ai-audit/en", fi: "/ai-audit", "x-default": "/ai-audit" },
  },
  openGraph: {
    title,
    description,
    url: "/ai-audit/en",
    siteName: "BizVision",
    type: "website",
    locale: "en_GB",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "BizVision" }],
  },
  twitter: { title, description },
};

export default function AiAuditEnPage() {
  return <AuditPageShell content={enContent} lang="en" />;
}
