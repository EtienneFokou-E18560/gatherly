import Link from "next/link";
import { notFound } from "next/navigation";
import { GuestManager } from "@/components/guests/guest-manager";
import { SiteHeader } from "@/components/site-chrome";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { cn } from "@/lib/utils";
import type { GuestRow, RsvpQuestionRow, RsvpRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function GuestsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .eq("owner_id", user.id)
    .single();
  if (!event) notFound();

  const [{ data: guests }, { data: rsvps }, { data: questions }] = await Promise.all([
    supabase.from("guests").select("*").eq("event_id", id).order("created_at"),
    supabase.from("rsvps").select("*").eq("event_id", id).order("submitted_at", { ascending: false }),
    supabase.from("rsvp_questions").select("*").eq("event_id", id).order("display_order"),
  ]);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link href={`/events/${id}/edit`} className="text-sm text-muted-foreground underline">
              Back to editor
            </Link>
            <h1 className="text-5xl">Guests · {event.title}</h1>
          </div>
          <Link href={`/events/${id}/analytics`} className={cn(buttonVariants({ variant: "outline" }))}>
            Analytics
          </Link>
        </div>
        <GuestManager
          eventId={id}
          slug={event.slug}
          guests={(guests || []) as GuestRow[]}
          rsvps={(rsvps || []) as RsvpRow[]}
          questions={(questions || []) as RsvpQuestionRow[]}
        />
      </main>
    </>
  );
}
