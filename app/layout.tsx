import type { Metadata } from "next";
import { Geist, Geist_Mono, Lora, Nunito } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["400", "500", "600", "700"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "AI Notes - Smart Note Taking",
    template: "%s | AI Notes",
  },
  description: "AI-powered note taking app with intelligent organization, smart search, and knowledge graphs. Capture ideas, connect thoughts, and never lose an insight.",
  keywords: ["notes", "AI", "markdown", "knowledge management", "productivity", "note-taking", "Craft.do alternative"],
  authors: [{ name: "AI Notes Team" }],
  creator: "AI Notes",
  publisher: "AI Notes",
  metadataBase: new URL("https://ai-notes.app"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://ai-notes.app",
    siteName: "AI Notes",
    title: "AI Notes - Smart Note Taking",
    description: "AI-powered note taking app with intelligent organization, smart search, and knowledge graphs.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "AI Notes - Smart Note Taking App",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Notes - Smart Note Taking",
    description: "AI-powered note taking app with intelligent organization, smart search, and knowledge graphs.",
    images: ["/og-image.png"],
    creator: "@ainotes",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${lora.variable} ${nunito.variable} antialiased min-h-screen bg-[var(--craft-bg-secondary)]`}
      >
        <Providers>
          {children}
          <Toaster richColors position="bottom-right" />
        </Providers>
      </body>
    </html>
  );
}
