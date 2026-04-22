import Link from "next/link";
import { Activity, Bell, ShieldCheck } from "lucide-react";
import { LogoutButton } from "@/components/LogoutButton";

export const dynamic = "force-dynamic";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0d1117]">
      <header className="border-b border-[#24354a] bg-[#0f1724]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4 md:px-10">
          <Link href="/dashboard" className="font-[var(--font-heading)] text-lg font-semibold text-[#eef4ff]">
            Honeytools Dashboard
          </Link>
          <nav className="flex flex-wrap items-center gap-2 text-sm">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-md border border-[#30465f] bg-[#111b2a] px-3 py-2 text-[#d5e3f5] hover:border-[#4d6789]"
            >
              <ShieldCheck size={14} /> Overview
            </Link>
            <Link
              href="/dashboard/tripwires"
              className="inline-flex items-center gap-2 rounded-md border border-[#30465f] bg-[#111b2a] px-3 py-2 text-[#d5e3f5] hover:border-[#4d6789]"
            >
              <Activity size={14} /> Tripwires
            </Link>
            <Link
              href="/dashboard/alerts"
              className="inline-flex items-center gap-2 rounded-md border border-[#30465f] bg-[#111b2a] px-3 py-2 text-[#d5e3f5] hover:border-[#4d6789]"
            >
              <Bell size={14} /> Alerts
            </Link>
          </nav>
          <LogoutButton />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8 md:px-10">{children}</main>
    </div>
  );
}
