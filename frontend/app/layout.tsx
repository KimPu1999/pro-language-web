import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PwaRegister } from "@/components/pwa-register";
import { SiteFrame } from "@/components/site-frame";
import { I18nProvider } from "@/lib/i18n";
import { TypographyProvider } from "@/components/typography-provider";
import { ThemeProvider } from "@/components/theme-provider";

const fallbackMetadata: Metadata = {
  title: { default: "Learn-Coding | Master Coding. Build Your Future.", template: "%s | Learn-Coding" },
  description: "Free programming courses, coding challenges, learning paths, and practical projects for curious builders.",
  openGraph: { title: "Learn-Coding", siteName: "Learn-Coding", description: "Master coding with free courses, challenges, and real-world projects.", type: "website" },
  icons: {
    icon: [{ url: "/branding/tkp.png", type: "image/png", sizes: "288x288" }],
    shortcut: ["/branding/tkp.png"],
    apple: [{ url: "/branding/tkp.png", type: "image/png", sizes: "288x288" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  return fallbackMetadata;
}

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning>
    <body><ThemeProvider><I18nProvider><TypographyProvider /><PwaRegister /><SiteFrame>{children}</SiteFrame></I18nProvider></ThemeProvider></body>
  </html>;
}
