import type { Metadata } from "next";
import "./globals.css";
import "./seascape.css";
import "./ambient-background.css";
import "./playgrounds.css";
import "./aim-trainer.css";
import "./craft-playgrounds.css";
import "./interactive-journeys.css";
import "./gallery.css";

const title = "Digital Islands · LoseYoung";
const description = "数字岛屿 · LoseYoung 的私人作品集。在月下海面，探访照片岛、妖精国余响、栅域余烬和途屿，试玩每座岛屿的互动作品。";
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
    images: [{ url: `${siteUrl}/nocturnes/photos.webp`, width: 1672, height: 941, alt: "LoseYoung 数字岛屿门户" }],
  },
  twitter: { card: "summary_large_image", title, description, images: [`${siteUrl}/nocturnes/photos.webp`] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
