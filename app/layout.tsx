import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const headerList = await headers();
  const host = headerList.get("host") ?? "localhost:3000";
  const protocol = headerList.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const base = new URL(`${protocol}://${host}`);
  return {
    metadataBase: base,
    title: "前世メーカー | あなたの前世、つくります。",
    description: "生年月日と10個の直感から、AIがあなただけの前世をでっちあげるポップな遊び。",
    icons: {
      icon: [{ url: "/favicon.ico", type: "image/x-icon" }],
      shortcut: "/favicon.ico",
    },
    openGraph: {
      title: "前世メーカー",
      description: "生年月日と10個の直感から、あなたの前世をつくります。",
      images: [{ url: new URL("/og.png", base).toString(), width: 1200, height: 630, alt: "前世メーカー" }],
      locale: "ja_JP",
      type: "website",
    },
    twitter: { card: "summary_large_image", images: [new URL("/og.png", base).toString()] },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ja"><body>{children}</body></html>;
}
