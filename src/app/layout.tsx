import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "FitSure by Cartor Labs", description: "Evidence-based fashion purchase decision copilot." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
