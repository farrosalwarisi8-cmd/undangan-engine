import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAllEvents } from "../../lib/actions/evsnts";
import AdminDashboard from "./AdminDashboard";

interface PageProps {
  searchParams: Promise<{ secret?: string }>;
}

export const metadata: Metadata = {
  title: "Admin Dashboard — Undangan Engine",
  robots: { index: false, follow: false },
};

/**
 * Admin page — protected by a simple shared secret in the URL.
 * In production, you'd use proper auth. For this MVP, ?secret= is sufficient
 * to keep the admin page from being publicly accessible.
 *
 * If ADMIN_SECRET env is not set, the admin is accessible without a secret
 * (for local development convenience).
 */
export default async function AdminPage({ searchParams }: PageProps) {
  const { secret } = await searchParams;
  const adminSecret = process.env.ADMIN_SECRET;

  // If ADMIN_SECRET is set, require it
  if (adminSecret && secret !== adminSecret) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-50 mb-4">
          <span className="text-2xl">🔐</span>
        </div>
        <h2 className="font-display text-xl text-charcoal mb-2">
          Akses Admin Diperlukan
        </h2>
        <p className="font-body text-sm text-charcoal/50">
          Tambahkan ?secret=... di URL untuk mengakses halaman ini.
        </p>
      </div>
    );
  }

  const events = await getAllEvents();

  return <AdminDashboard initialEvents={events} adminSecret={adminSecret || ""} />;
}