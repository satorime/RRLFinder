import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { Navbar } from "@/components/Navbar";
import { ChatBot } from "@/components/ChatBot";
import "./globals.css";

export const metadata: Metadata = {
  title: "RRL Finder - AI-Powered Research Literature Review",
  description:
    "Search academic papers via OpenAlex, rank them by relevance, and generate a Review of Related Literature using AI.",
  keywords: [
    "research",
    "literature review",
    "RRL",
    "academic papers",
    "OpenAlex",
    "AI writing",
  ],
  authors: [{ name: "Brix Bitayo" }],
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
  },
  openGraph: {
    title: "RRL Finder - AI-Powered Research Literature Review",
    description:
      "Search academic papers and generate AI-powered literature reviews instantly.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen bg-background antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <div className="relative flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <ChatBot />
            <footer className="border-t border-border py-6 mt-auto">
              <div className="container mx-auto px-4 max-w-7xl space-y-1">
                <p className="text-center text-sm text-muted-foreground">
                  RRL Finder — Powered by{" "}
                  <a
                    href="https://openalex.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    OpenAlex
                  </a>{" "}
                  &{" "}
                  <a
                    href="https://groq.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Groq
                  </a>
                </p>
                <p className="text-center text-xs text-muted-foreground">
                  © 2026 Brix Bitayo • All rights reserved
                </p>
              </div>
            </footer>
          </div>
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: "hsl(var(--card))",
                color: "hsl(var(--foreground))",
                border: "1px solid hsl(var(--border))",
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
