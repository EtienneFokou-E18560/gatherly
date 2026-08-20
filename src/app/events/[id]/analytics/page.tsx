import Link from "next/link";
import { format } from "date-fns";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { SiteHeader } from "@/components/site-chrome";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage({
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

  const [{ data: guests }, { data: rsvps }, { data: views }] = await Promise.all([
    supabase.from("guests").select("id").eq("event_id", id),
    supabase.from("rsvps").select("*").eq("event_id", id).order("submitted_at", { ascending: false }),
    supabase.from("analytics_events").select("*").eq("event_id", id).eq("event_type", "view"),
  ]);

  const invited = guests?.length || 0;
  const attending = rsvps?.filter((row) => row.status === "yes").length || 0;
  const declined = rsvps?.filter((row) => row.status === "no").length || 0;
  const maybe = rsvps?.filter((row) => row.status === "maybe").length || 0;
  const awaiting = Math.max(0, invited - (rsvps?.length || 0));
  const viewCount = views?.length || 0;
  const unique = new Set((views || []).map((row) => row.session_id).filter(Boolean)).size;
  const conversion = viewCount ? Math.round(((rsvps?.length || 0) / viewCount) * 100) : 0;

  const byDay = new Map<string, number>();
  for (const row of rsvps || []) {
    const day = format(new Date(row.submitted_at), "MMM d");
    byDay.set(day, (byDay.get(day) || 0) + 1);
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <Link href={`/events/${id}/edit`} className="text-sm text-muted-foreground underline">
          Back to editor
        </Link>
        <h1 className="mt-2 text-5xl">Analytics · {event.title}</h1>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Views", viewCount],
            ["Unique visitors", unique],
            ["RSVP conversion", `${conversion}%`],
            ["Invited", invited],
            ["Attending", attending],
            ["Declined", declined],
            ["Maybe", maybe],
            ["Awaiting", awaiting],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-3xl border bg-card p-6">
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="mt-2 text-3xl">{value}</p>
            </div>
          ))}
        </div>

        <section className="mt-12">
          <h2 className="text-2xl">RSVP activity</h2>
          {byDay.size === 0 ? (
            <p className="mt-3 text-muted-foreground">No responses yet.</p>
          ) : (
            <ul className="mt-4 space-y-2 text-sm">
              {[...byDay.entries()].map(([day, count]) => (
                <li key={day} className="flex justify-between rounded-xl bg-card px-4 py-3">
                  <span>{day}</span>
                  <span>{count}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-12">
          <h2 className="text-2xl">Recent responses</h2>
          {!rsvps?.length ? (
            <div className="mt-4">
              <EmptyState
                title="No RSVP responses"
                description="Share the invitation to start collecting replies."
              />
            </div>
          ) : (
            <ul className="mt-4 divide-y rounded-3xl border bg-card">
              {rsvps.slice(0, 20).map((row) => (
                <li key={row.id} className="flex flex-wrap justify-between gap-3 px-5 py-4 text-sm">
                  <div>
                    <p className="font-medium">{row.attendee_name}</p>
                    <p className="text-muted-foreground">
                      {row.status} · {row.guest_count} guest{row.guest_count === 1 ? "" : "s"}
                    </p>
                  </div>
                  <p className="text-muted-foreground">{format(new Date(row.submitted_at), "PPp")}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
