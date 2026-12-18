import type { Metadata } from "next";
import type { ReactElement } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "이정운 포트폴리오",
  description: "스크롤에 따라 슬라이드가 넘어가는 프론트엔드 개발자 이정운의 포트폴리오",
};

const RootLayout = ({ children }: LayoutProps<"/">): ReactElement => (
  <html lang="ko" className="h-full antialiased">
    <body className="min-h-full font-sans">{children}</body>
  </html>
);

export default RootLayout;
