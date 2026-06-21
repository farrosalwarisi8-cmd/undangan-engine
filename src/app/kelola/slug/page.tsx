import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getEventWithToken } from "../../../lib/actions/evsnts";
import { getGuests } from "@/lib/actions/guests";
import KelolaPage from "./KelolaPage";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ key?: string }>;
}

export const metadata: Metadata = {
  title: "Kelola Undangan — Undangan Engine",
  robots: { index: false, follow: false },
};

export default async function KelolaSlugPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { key } = await searchParams;

  if (!key) {
    redirect("/");
  }

  const eventResult = await getEventWithToken(slug, key);

  if (!eventResult.success || !eventResult.data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-50 mb-4">
          <span className="text-2xl">🔒</span>
        </div>
        <h2 className="font-display text-xl text-charcoal mb-2">
          Akses Ditolak
        </h2>
        <p className="font-body text-sm text-charcoal/50">
          {eventResult.error}
        </p>
      </div>
    );
  }

  const event = eventResult.data;
  const guestsResult = await getGuests(slug, key);
  const guests = guestsResult.success ? guestsResult.data ?? [] : [];

  return <KelolaPage event={event} initialGuests={guests} token={key} />;
}