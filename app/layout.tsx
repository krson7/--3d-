import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "익산시 이리북초등학교 디지털 미술관",
  description: "익산시 이리북초등학교 디지털 미술관. 아이들의 그림 열 점을 천천히 걸으며 한 점씩 가까이 감상하는 3D 전시.",
};

export const viewport: Viewport = { themeColor: "#090a0a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ko"><body>{children}</body></html>;
}
