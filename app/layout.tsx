import type { Metadata, Viewport } from "next";
import { Fraunces, Instrument_Sans } from "next/font/google";
import "./globals.css";
import "./kit.css";

const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", axes: ["opsz", "SOFT"] });

export const metadata: Metadata = {
  title: "jaal: the browser that does the busywork",
  description:
    "jaal is a fast browser for Windows and Mac with an agent built in. It books the room, fills in the form and sorts your open tabs, on the ChatGPT or Claude plan you already pay for.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Before the sky draws, the browser's own bars match the morning zenith.
  themeColor: "#1d4db3",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${instrument.variable} ${fraunces.variable}`}>
      <body>{children}</body>
    </html>
  );
}
