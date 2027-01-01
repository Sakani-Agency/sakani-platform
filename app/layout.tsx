import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "وكالة سكني | Sakani",
  description: "سكني كل ما يحتاجه السائح في إثيوبيا."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar">
      <body className="min-h-screen bg-sakani-sand text-sakani-charcoal antialiased">
        {children}
      </body>
    </html>
  );
}
