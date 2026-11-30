import type { Metadata } from "next";
import { Montserrat, Oswald, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { BRAND_NAME, BRAND_TAGLINE } from "@/lib/constants";
import { Providers } from "@/components/Providers";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "600"],
});

export const metadata: Metadata = {
  title: `${BRAND_NAME} | ${BRAND_TAGLINE} — Iván Hamilton`,
  description:
    "La fusión científica de musculación, gimnasia, Pilates, HIIT, funcional y suspensión. Entrenamientos de 35 a 50 minutos con efecto EPOC hasta por 72 horas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${montserrat.variable} ${oswald.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-carbon text-white selection:bg-hifit-blue selection:text-white"
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
