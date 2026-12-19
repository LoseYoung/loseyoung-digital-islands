import type { Metadata } from "next";
import "./globals.css";
import "./plates.css";
import "./projects.css";

const title = "Digital Islands · LoseYoung";
const description = "LoseYoung 数字岛屿。摄影、游戏与协作旅行作品集。照片岛、妖精国余响、栅域余烬与途屿。";
// Use the configured Pages URL or the known Sites origin; never trust request host headers.
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://loseyoung-digital-islands.lzy793222567.chatgpt.site").replace(/\/$/, "");

export const metadata: Metadata = {
  title,
  description,
  metadataBase: new URL(`${siteUrl}/`),
  alternates: { canonical: `${siteUrl}/` },
  openGraph: {
    title,
    description,
    type: "website",
    url: `${siteUrl}/`,
    images: [{ url: `${siteUrl}/breach.webp`, width: 1839, height: 855, alt: "LoseYoung 数字岛屿门户" }],
  },
  twitter: { card: "summary_large_image", title, description, images: [`${siteUrl}/breach.webp`] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><head><link rel="icon" type="image/svg+xml" href={(process.env.NEXT_PUBLIC_BASE_PATH || "")+"/mark.svg"}/></head><body>{children}</body></html>;
}
