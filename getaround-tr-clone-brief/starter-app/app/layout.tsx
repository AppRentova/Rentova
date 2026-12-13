import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { AuthProvider } from "../components/auth-provider";
import { LocaleProvider } from "../components/locale-provider";
import { QueryProvider } from "../components/query-provider";
import { SiteHeader } from "../components/site-header";
import "./globals.css";
import "maplibre-gl/dist/maplibre-gl.css";

export const metadata: Metadata = {
  title: { default: "Rentova — Local cars, on your time", template: "%s — Rentova" },
  description: "Find and book nearby cars by the hour or day.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#510f84",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          <LocaleProvider>
            <AuthProvider>
              <SiteHeader />
              {children}
              <footer>
                <strong>Rentova</strong>
                <span>Illustrative MVP · Turkey-ready architecture</span>
                <Link href="/trust">Trust &amp; Insurance</Link>
                <a href="mailto:apprentova@gmail.com">apprentova@gmail.com</a>
              </footer>
            </AuthProvider>
          </LocaleProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
