import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vuorovahti – työvuorosuunnittelu",
  description: "Työvuorot, osastojen henkilöstötarpeet ja tuntitavoitteet yhdessä näkymässä.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fi"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
