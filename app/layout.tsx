import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  weight: ["700", "800"],
});

const instrument = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  weight: ["400", "500", "600"],
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-ibm-plex-mono",
  weight: ["500"],
});

export const metadata: Metadata = {
  title: "FoodRescue Perú | Trujillanos Rescatando Comida",
  description: "Rescata comida deliciosa de panaderías, cafeterías y restaurantes en Trujillo con hasta 70% de descuento.",
  manifest: "/manifest.json",
  icons: {
    icon: "/img/isotipo.svg",
    apple: "/img/icon-192.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${bricolage.variable} ${instrument.variable} ${ibmPlexMono.variable}`}>
      <head>
        <meta name="theme-color" content="#1B7A4B" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body className="bg-fr-verde-hondo min-h-screen flex justify-center antialiased">
        {/* Desktop Container Wrapper */}
        <div className="w-full max-w-[430px] min-h-screen bg-fr-crema text-fr-carbon font-body flex flex-col relative shadow-[0_0_24px_rgba(14,59,38,0.15)] overflow-x-hidden">
          {children}
        </div>
      </body>
    </html>
  );
}
