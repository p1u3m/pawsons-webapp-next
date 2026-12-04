import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Pawsons Admin" },
  robots: { index: false, follow: false },
};

// Pawstools' type: Geist for Latin, LINE Seed TH for Thai (globals.css, :root:has([data-admin])).
const geist = Geist({ subsets: ["latin"], display: "swap", variable: "--font-admin" });

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return (
    <>
      {/* The font variable on :root too, so menus and the phone sheet portalled to <body> match. */}
      <style href="admin-font" precedence="default">
        {`:root{--font-admin:${geist.style.fontFamily}}`}
      </style>
      <AdminShell email={user.email ?? ""} fontClassName={geist.variable}>
        {children}
      </AdminShell>
    </>
  );
}
