import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Haber Doğruluk Analizi",
  description: "Haberin doğruluğunu Grok, Gemini ve ChatGPT ile ölçün",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
