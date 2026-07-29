import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Adventure Runner — HTML5 Endless Running Game",
  description: "穿越失落遗迹，跃过危险陷阱，在这款精美的 HTML5 无尽跑酷游戏中不断挑战更远的距离。",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
