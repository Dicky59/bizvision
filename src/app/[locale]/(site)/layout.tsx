import { setRequestLocale } from "next-intl/server";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import ChatWidget from "@/components/layout/ChatWidget";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function SiteLayout({ children, params }: Props) {
  const { locale } = await params;
  // Layouts and pages render in parallel, so each must set the locale itself.
  setRequestLocale(locale);

  return (
    <>
      <SiteHeader />
      <main id="main-content">{children}</main>
      <SiteFooter />
      <ChatWidget />
    </>
  );
}
