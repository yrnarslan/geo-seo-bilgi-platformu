import type { Metadata } from "next";
import type { ReactNode } from "react";
import AdminKoruma from "@/components/admin/AdminKoruma";

export const metadata: Metadata = {
  title: "Admin Paneli",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminKoruma>{children}</AdminKoruma>;
}