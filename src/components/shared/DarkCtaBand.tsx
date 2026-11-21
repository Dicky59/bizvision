import Image from "next/image";
import { Link } from "@/i18n/navigation";

interface DarkCtaBandProps {
  eyebrow: string;
  heading: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  headshot?: { src: string; alt: string };
  /** "light" renders on --surface for secondary CTAs that sit beside a dark band. */
  variant?: "dark" | "light";
}

export default function DarkCtaBand({ eyebrow, heading, body, ctaLabel, ctaHref, headshot, variant = "dark" }: DarkCtaBandProps) {
  const light = variant === "light";
  return (
    <section
      className={
        light
          ? "bg-surface text-ink py-16 lg:py-20 border-y border-bone"
          : "bg-hero-bg text-hero-text py-24 lg:py-32"
      }
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-start lg:gap-16">
          <div className="flex-1">
            <p className={`font-mono text-[11px] uppercase tracking-[0.12em] mb-6 ${light ? "text-ochre-deep" : "text-ochre-lite"}`}>
              {eyebrow}
            </p>
            <h2
              className={`font-display font-bold leading-tight max-w-2xl mb-6 ${light ? "text-ink" : "text-hero-text"}`}
              style={{ fontSize: "clamp(1.75rem, 4vw, 3rem)" }}
            >
              {heading}
            </h2>
            <p className={`text-lg leading-relaxed max-w-xl ${light ? "text-taupe mb-8" : "text-hero-text/80 mb-12"}`}>
              {body}
            </p>
            <Link
              href={ctaHref}
              className={`inline-flex items-center justify-center h-12 px-6 rounded bg-ochre text-hero-text font-medium text-base transition-colors hover:bg-ochre-deep focus-visible:outline-2 focus-visible:outline-offset-2 ${light ? "focus-visible:outline-ochre-deep" : "focus-visible:outline-ochre-lite"}`}
            >
              {ctaLabel}
            </Link>
          </div>

          {headshot && (
            <div className="mt-12 lg:mt-0 lg:pt-2 shrink-0">
              <Image
                src={headshot.src}
                alt={headshot.alt}
                width={96}
                height={96}
                className="rounded-full object-cover object-top ring-2 ring-ochre-lite/40"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
