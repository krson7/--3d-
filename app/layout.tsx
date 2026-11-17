import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "우리 학교 이야기 — 이리북 디지털 미술관",
  description: "익산시 이리북초등학교 디지털 미술관 제3전시실. 아이들의 눈으로 바라본 학교의 하루, 여섯 점의 그림을 만나는 3D 자동 전시.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ko"><body>{children}</body></html>;
}
