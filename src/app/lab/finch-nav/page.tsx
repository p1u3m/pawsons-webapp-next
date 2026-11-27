import { FinchNavLab } from "./finch-nav-lab";

// Sandbox for the Finch-style navigation. Not linked from anywhere and not indexed.
export const metadata = { title: "Lab: Finch nav", robots: { index: false, follow: false } };

export default function FinchNavLabPage() {
  return <FinchNavLab />;
}
