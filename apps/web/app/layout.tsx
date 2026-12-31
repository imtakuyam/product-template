import type { Metadata } from "next";
import type { ReactNode } from "react";
import { APP_NAME } from "@/src/appName";
import "./globals.css";

export const metadata: Metadata = {
  title: APP_NAME,
  icons: { apple: "/apple-touch-icon.png" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
