import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "모임한칸",
  description: "가까운 곳에서 열리는 소모임을 둘러보는 웹사이트",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
