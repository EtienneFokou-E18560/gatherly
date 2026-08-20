import { format } from "date-fns";
import Link from "next/link";
import { redirect } from "next/navigation";
import { EventActions } from "@/components/dashboard/event-actions";
import { EmptyState } from "@/components/empty-state";
import { SiteHeader } from "@/components/site-chrome";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { supabase, user } = await requireUser();

  const { data: events } = await supabase
    .from("events")
    .select("*")
    .eq("owner_id", user.id)
    .order("updated_at", { ascending: false });

  const eventIds = (events || []).map((event) => event.id);
  const [{ data: rsvps }, { data: guests }, { data: views }] = await Promise.all([
    eventIds.length
      ? supabase.from("rsvps").select("event_id, status").in("event_id", eventIds)
      : Promise.resolve({ data: [] }),
    eventIds.length
      ? supabase.from("guests").select("event_id").in("event_id", eventIds)
      : Promise.resolve({ data: [] }),
    eventIds.length
      ? supabase
          .from("analytics_events")
          .select("event_id")
          .eq("event_type", "view")
          .in("event_id", eventIds)
      : Promise.resolve({ data: [] }),
  ]);

  function stats(id: string) {
    const eventRsvps = (rsvps || []).filter((row) => row.event_id === id);
    const invited = (guests || []).filter((row) => row.event_id === id).length;
    const attending = eventRsvps.filter((row) => row.status === "yes").length;
    const declined = eventRsvps.filter((row) => row.status === "no").length;
    const maybe = eventRsvps.filter((row) => row.status === "maybe").length;
    const awaiting = Math.max(0, invited - eventRsvps.length);
    const viewCount = (views || []).filter((row) => row.event_id === id).length;
    return { invited, attending, declined, maybe, awaiting, viewCount };
  }

  if (!events) {
    redirect("/login");
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-5xl">My events</h1>
            <p className="mt-2 text-muted-foreground">Draft, publish, and watch the replies come in.</p>
          </div>
          <Link href="/events/new" className={cn(buttonVariants())}>
            Create new event
          </Link>
        </div>

        {!events.length ? (
          <div className="mt-12">
            <EmptyState
              title="No events yet"
              description="Create your first invitation from a template or a blank page."
              actionHref="/events/new"
              actionLabel="Create an event"
            />
          </div>
        ) : (
          <div className="mt-10 grid gap-6">
            {events.map((event) => {
              const s = stats(event.id);
              return (
                <article key={event.id} className="overflow-hidden rounded-3xl border bg-card md:grid md:grid-cols-[220px_1fr]">
                  <div className="min-h-[160px] bg-muted">
                    {event.cover_image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={event.cover_image_url}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                        No cover yet
                      </div>
                    )}
                  </div>
                  <div className="space-y-4 p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className="text-2xl">{event.title}</h2>
                        <p className="text-sm text-muted-foreground">
                          {event.start_at
                            ? format(new Date(event.start_at), "PPP")
                            : "Date to be announced"}
                          {event.slug ? ` · /invite/${event.slug}` : ""}
                        </p>
                      </div>
                      <Badge variant={event.status === "published" ? "default" : "secondary"}>
                        {event.status}
                      </Badge>
                    </div>
                    <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-5">
                      <div>
                        <dt className="text-muted-foreground">Invited</dt>
                        <dd className="text-lg">{s.invited}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Attending</dt>
                        <dd className="text-lg">{s.attending}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Declined</dt>
                        <dd className="text-lg">{s.declined}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Awaiting</dt>
                        <dd className="text-lg">{s.awaiting}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Views</dt>
                        <dd className="text-lg">{s.viewCount}</dd>
                      </div>
                    </dl>
                    <EventActions
                      eventId={event.id}
                      slug={event.slug}
                      title={event.title}
                      status={event.status}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
