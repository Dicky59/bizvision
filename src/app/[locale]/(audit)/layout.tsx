import { setRequestLocale } from "next-intl/server";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function AuditLayout({ children, params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <main id="main-content">{children}</main>;
}
