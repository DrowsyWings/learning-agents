import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "katex/dist/katex.min.css";
import { AppShell } from "@/components/app-shell";
import { themeInitScript } from "@/components/theme-toggle";
import { getAllProgress, getFlashcardCounts } from "@/lib/db/queries";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AI Agents Engineering University",
  description:
    "A university-grade, project-driven platform for learning AI Agent engineering from foundations to research and production.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const progress = getAllProgress();
  const { due } = getFlashcardCounts();
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full">
        <AppShell progress={progress} dueCount={due}>
          {children}
        </AppShell>
      </body>
    </html>
  );
}
