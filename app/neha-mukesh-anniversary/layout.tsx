import type { Metadata } from "next";
import { Cormorant_Garamond, Jost, Playfair_Display } from "next/font/google";
import styles from "./magazine.module.css";

const display = Playfair_Display({
  variable: "--f-display",
  subsets: ["latin"],
  style: ["normal", "italic"],
});
const body = Cormorant_Garamond({
  variable: "--f-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});
const label = Jost({ variable: "--f-label", subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  title: "Three Decades of Togetherness · Neha & Mukesh",
  description: "A virtual magazine celebrating 30 years of Neha & Mukesh.",
};

export default function AnniversaryLayout({ children }: LayoutProps<"/neha-mukesh-anniversary">) {
  return <div className={`${styles.theme} ${display.variable} ${body.variable} ${label.variable}`}>{children}</div>;
}
