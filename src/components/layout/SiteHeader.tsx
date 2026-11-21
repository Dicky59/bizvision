import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import DesktopNav from "./DesktopNav";
import MobileMenu from "./MobileMenu";
import LocaleSwitcher from "./LocaleSwitcher";

const serviceItems = [
  { key: "digitalDev", href: "/digital-development" },
  { key: "aiAutomation", href: "/ai-automation" },
  { key: "consulting", href: "/consulting-architecture" },
] as const;

const linkItems = [
  { key: "about", href: "/about" },
  { key: "contact", href: "/about#contact" },
] as const;

const auditHref = "/ai-audit";

export default async function SiteHeader() {
  const t = await getTranslations("Nav");

  const services = serviceItems.map((i) => ({ href: i.href, label: t(i.key) }));
  const links = linkItems.map((i) => ({ href: i.href, label: t(i.key) }));
  const audit = { href: auditHref, label: t("audit") };

  return (
    <header className="sticky top-0 z-50 bg-surface/95 backdrop-blur-sm border-b border-bone">
      <div className="mx-auto max-w-6xl px-6 lg:px-8 h-[65px] flex items-center justify-between gap-6">
        <Link
          href="/"
          aria-label={t("logoLabel")}
          className="font-display font-bold text-xl text-ink tracking-tight shrink-0 hover:text-ochre-deep transition-colors"
        >
          Biz
          <span className="text-ochre-deep">Vision</span>
        </Link>

        <div className="hidden lg:flex items-center gap-6 xl:gap-8">
          <DesktopNav
            ariaLabel="Main navigation"
            servicesLabel={t("services")}
            services={services}
            links={links}
            audit={audit}
          />
          <LocaleSwitcher />
        </div>

        <MobileMenu
          title={t("menu")}
          servicesLabel={t("services")}
          services={services}
          links={links}
          audit={audit}
          openLabel={t("openMenu")}
          closeLabel={t("closeMenu")}
        />
      </div>
    </header>
  );
}
