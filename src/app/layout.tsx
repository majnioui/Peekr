import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LinkGuard — Safe Link Previewer for Gamers",
  description:
    "Paste any link and preview it safely. Our server-side browser captures a screenshot so no scripts ever run on your device. Perfect for gamers receiving links from strangers.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
