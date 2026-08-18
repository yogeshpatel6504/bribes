import type { Metadata } from "next";
import { Bitter, Karla, Courier_Prime } from "next/font/google";
import "./globals.css";

const bitter = Bitter({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-bitter", display: "swap" });
const karla = Karla({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-karla", display: "swap" });
const courierPrime = Courier_Prime({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-courier-prime",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bina Raseed — a public record of bribes paid in India",
  description:
    "File the receipt you never got. Say which office asked, what it was for and how much, without naming any person.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bitter.variable} ${karla.variable} ${courierPrime.variable}`}>
      <body>{children}</body>
    </html>
  );
}
