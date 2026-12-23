import type { Metadata } from "next";
import { Instrument_Sans, Syne } from "next/font/google";
import styles from "./dailyspin.module.css";

const display = Syne({ variable: "--font-display", subsets: ["latin"], weight: ["700", "800"] });
const body = Instrument_Sans({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Daily Spin",
  description: "One release a day, from a random year, picked from that day's most-listened drops. Plays on YouTube.",
};

export default function DailySpinLayout({ children }: LayoutProps<"/dailyspin">) {
  return (
    <div className={`${styles.theme} ${display.variable} ${body.variable}`}>{children}</div>
  );
}
