import type { Metadata } from "next";
import { FinchShell } from "./finch-shell";

// The Finch-style design of the whole site, built apart from the real pages. Not indexed.
export const metadata: Metadata = {
  title: "Lab: Finch design",
  robots: { index: false, follow: false },
};

export default function FinchLabLayout({ children }: { children: React.ReactNode }) {
  return <FinchShell>{children}</FinchShell>;
}
