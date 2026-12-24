import type { Metadata } from "next";
import { Chakra_Petch, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

// Chakra Petch dá o tom de engenharia nos títulos e símbolos; Plex Sans lê bem em texto corrido; Plex Mono para dados
const display = Chakra_Petch({ variable: "--font-display", weight: ["500", "600", "700"], subsets: ["latin"] });
const sans = IBM_Plex_Sans({ variable: "--font-plex-sans", weight: ["400", "500"], subsets: ["latin"] });
const mono = IBM_Plex_Mono({ variable: "--font-plex-mono", weight: ["400", "500"], subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL('https://stackmap.viniciusvirtuoso.com'),
  title: "Stackmap · Seu stack num único perfil",
  description: "Seu stack ligado num único perfil: um chip por tecnologia, com a categoria na cor e o nível no sinal.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${sans.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
