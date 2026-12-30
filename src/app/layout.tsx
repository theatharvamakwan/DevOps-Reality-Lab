import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@xterm/xterm/css/xterm.css";
import "./globals.css";
import { SiteFooter } from "../features/site/site-footer";
import "../features/site/site-chrome.css";

export const metadata: Metadata = {
  title: { default: "DevOps Reality Lab", template: "%s | DevOps Reality Lab" },
  description: "Practice production operations through guided missions, visual simulations and curated DevOps learning paths.",
  applicationName: "DevOps Reality Lab",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to main content</a>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
