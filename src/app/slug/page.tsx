import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicEvent } from "../../lib/actions/evsnts";
import { getApprovedWishes } from "@/lib/actions/wishes";
import InvitationPage from "./InvitationPage";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = await getPublicEvent(slug);

  if (!event) {
    return { title: "Undangan tidak ditemukan" };
  }

  return {
    title: `${event.bride_name} & ${event.groom_name} — Undangan Pernikahan`,
    description: `Anda diundang ke pernikahan ${event.bride_name} & ${event.groom_name}`,
    openGraph: {
      title: `${event.bride_name} & ${event.groom_name}`,
      description: `Undangan Pernikahan — ${event.event_location}`,
      images: event.cover_image_url ? [event.cover_image_url] : [],
    },
  };
}

export default async function SlugPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { to } = await searchParams;
  const event = await getPublicEvent(slug);

  if (!event) {
    notFound();
  }

  const wishes = await getApprovedWishes(event.id);

  // Decode guest name from URL param
  const guestName = to
    ? decodeURIComponent(to.replace(/\+/g, " "))
    : "";

  return (
    <InvitationPage
      event={event}
      initialWishes={wishes}
      guestName={guestName}
    />
  );
}