import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import styles from "./posterstudio.module.css";

const sans = Schibsted_Grotesk({ variable: "--font-studio", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Poster Studio",
  description: "Compose and download generative animal posters.",
};

export const viewport: Viewport = { themeColor: "#fbfbfa" };

export default function PosterStudioLayout({ children }: LayoutProps<"/posterstudio">) {
  return <div className={`${styles.theme} ${sans.variable}`}>{children}</div>;
}
