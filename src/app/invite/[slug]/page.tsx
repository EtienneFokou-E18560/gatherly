import type { Metadata } from "next";
import { InvitationRenderer } from "@/components/invitation/invitation-renderer";
import { PasswordGate } from "@/components/invitation/password-gate";
import { RsvpForm } from "@/components/invitation/rsvp-form";
import { EmptyState } from "@/components/empty-state";
import { loadPublicInvitation, recordInvitationView } from "@/app/actions/events";
import { INVITATION_FONTS_HREF } from "@/lib/constants";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { PageConfig } from "@/lib/page-schema";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { title: "Invitation", robots: { index: false } };
  }
  const result = await loadPublicInvitation(slug);
  if (result.needsPassword || !result.invitation) {
    return {
      title: "Private invitation",
      robots: { index: false, follow: false },
    };
  }
  const event = result.invitation.event;
  const indexable = event.visibility === "public";
  return {
    title: event.title,
    description: event.description || `You're invited to ${event.title}`,
    robots: indexable ? { index: true } : { index: false, follow: false },
    openGraph: {
      title: event.title,
      description: event.description || `You're invited to ${event.title}`,
      images: event.cover_image_url ? [event.cover_image_url] : undefined,
    },
  };
}

export default async function InvitePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ g?: string }>;
}) {
  const { slug } = await params;
  const { g } = await searchParams;

  if (!isSupabaseConfigured()) {
    return (
      <EmptyState
        title="Invitation unavailable"
        description="This site is not connected to a database yet."
        actionHref="/"
        actionLabel="Go home"
      />
    );
  }

  let result: Awaited<ReturnType<typeof loadPublicInvitation>>;
  try {
    result = await loadPublicInvitation(slug, g);
  } catch {
    return (
      <main className="px-6 py-24">
        <EmptyState
          title="Could not open this invitation"
          description="Check that Supabase is configured, including the service role key for private events and RSVPs."
          actionHref="/"
          actionLabel="Go home"
        />
      </main>
    );
  }

  if (result.error === "not_found" || (!result.invitation && !result.needsPassword)) {
    return (
      <main className="px-6 py-24">
        <EmptyState
          title="This invitation is not available"
          description="The link may be incorrect, unpublished, or no longer active."
          actionHref="/"
          actionLabel="Go home"
        />
      </main>
    );
  }

  if (result.needsPassword) {
    return <PasswordGate slug={slug} />;
  }

  const invitation = result.invitation!;
  await recordInvitationView(invitation.event.id, invitation.guest?.id);
  const config = invitation.page.configuration as PageConfig;
  const themeColor = config.theme?.primary || "#3F5D4E";

  return (
    <>
      <link rel="stylesheet" href={INVITATION_FONTS_HREF} />
      <InvitationRenderer
        config={config}
        event={{
          title: invitation.event.title,
          startAt: invitation.event.start_at,
          venue: invitation.event.venue_name,
          address: invitation.event.address,
        }}
        updates={invitation.updates}
        rsvpSlot={
          <RsvpForm
            eventId={invitation.event.id}
            guestId={invitation.guest?.id}
            guestName={invitation.guest?.name}
            guestEmail={invitation.guest?.email}
            questions={invitation.questions}
            requireCode={invitation.event.has_invitation_code}
            themeColor={themeColor}
          />
        }
      />
    </>
  );
}
