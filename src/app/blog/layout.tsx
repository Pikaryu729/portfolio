import type { Metadata } from "next";
import { Instrument_Serif } from "next/font/google";
import "./blog.css";

const display = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: { default: "Blog", template: "%s — Ryushin Wells" },
  description:
    "Notes from Ryushin Wells on building software: systems, interfaces, and working with AI.",
};

export default function BlogRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className={`blog-root ${display.variable}`}>{children}</div>;
}
