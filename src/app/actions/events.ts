"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { requireUser } from "@/lib/auth";
import { clonePageConfig, type PageConfig } from "@/lib/page-schema";
import { hashSecret, rateLimit, verifySecret } from "@/lib/security";
import { slugify, withUniqueSuffix } from "@/lib/slug";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { pageFromTemplate } from "@/lib/templates/catalog";
import type { EventRow, EventUpdateRow, PublicInvitation, RsvpQuestionRow } from "@/types/database";

function sanitizeEvent(event: EventRow) {
  const {
    password_hash: _password,
    owner_id: _owner,
    invitation_code: _code,
    ...rest
  } = event;
  return { ...rest, has_invitation_code: Boolean(_code) };
}

async function uniqueSlug(supabase: Awaited<ReturnType<typeof createClient>>, base: string, ignoreId?: string) {
  let candidate = slugify(base) || "invitation";
  for (let i = 0; i < 8; i += 1) {
    const query = supabase.from("events").select("id").ilike("slug", candidate).maybeSingle();
    const { data } = await query;
    if (!data || data.id === ignoreId) return candidate;
    candidate = withUniqueSuffix(candidate);
  }
  return `${candidate}-${Date.now().toString(36)}`;
}

export async function createEvent(formData: FormData) {
  const { supabase, user } = await requireUser();
  const title = String(formData.get("title") || "Untitled event");
  const eventType = String(formData.get("event_type") || "custom");
  const hostName = String(formData.get("host_name") || "");
  const startDate = String(formData.get("start_date") || "");
  const startTime = String(formData.get("start_time") || "");
  const endTime = String(formData.get("end_time") || "");
  const timezone = String(formData.get("timezone") || "America/New_York");
  const locationType = String(formData.get("location_type") || "physical");
  const venue = String(formData.get("venue_name") || "");
  const address = String(formData.get("address") || "");
  const description = String(formData.get("description") || "");
  const templateId = String(formData.get("template_id") || "");
  const starterId = String(formData.get("starter_id") || "");
  const sourceId = templateId || starterId;

  const startAt = startDate ? new Date(`${startDate}T${startTime || "16:00"}`).toISOString() : null;
  const endAt =
    startDate && endTime ? new Date(`${startDate}T${endTime}`).toISOString() : null;

  const slug = await uniqueSlug(supabase, title);

  const insertPayload: Record<string, unknown> = {
    owner_id: user.id,
    title,
    event_type: eventType,
    host_name: hostName || null,
    start_at: startAt,
    end_at: endAt,
    timezone,
    location_type: locationType,
    venue_name: venue || null,
    address: address || null,
    description: description || null,
    slug,
    template_id: templateId || null,
  };

  let { data: event, error } = await supabase
    .from("events")
    .insert(insertPayload)
    .select("*")
    .single();

  if (error && templateId) {
    insertPayload.template_id = null;
    const retry = await supabase.from("events").insert(insertPayload).select("*").single();
    event = retry.data;
    error = retry.error;
  }

  if (error || !event) {
    return { error: error?.message || "Could not create the event." };
  }

  const page = pageFromTemplate(sourceId);
  const { error: pageError } = await supabase.from("event_pages").insert({
    event_id: event.id,
    configuration: page,
    theme: page.theme,
  });

  if (pageError) {
    return { error: pageError.message };
  }

  revalidatePath("/dashboard");
  return { id: event.id as string };
}

export async function saveEventPage(eventId: string, config: PageConfig) {
  const { supabase, user } = await requireUser();
  const { data: event } = await supabase
    .from("events")
    .select("id, owner_id")
    .eq("id", eventId)
    .single();
  if (!event || event.owner_id !== user.id) {
    return { error: "You cannot edit this event." };
  }

  const { error } = await supabase
    .from("event_pages")
    .update({ configuration: config, theme: config.theme })
    .eq("event_id", eventId);

  if (error) return { error: error.message };
  return { ok: true };
}

export async function updateEventDetails(eventId: string, formData: FormData) {
  const { supabase, user } = await requireUser();
  const payload = {
    title: String(formData.get("title") || "Untitled event"),
    host_name: String(formData.get("host_name") || "") || null,
    description: String(formData.get("description") || "") || null,
    event_type: String(formData.get("event_type") || "custom"),
    timezone: String(formData.get("timezone") || "America/New_York"),
    location_type: String(formData.get("location_type") || "physical"),
    venue_name: String(formData.get("venue_name") || "") || null,
    address: String(formData.get("address") || "") || null,
    virtual_url: String(formData.get("virtual_url") || "") || null,
    start_at: String(formData.get("start_at") || "") || null,
    end_at: String(formData.get("end_at") || "") || null,
    rsvp_deadline: String(formData.get("rsvp_deadline") || "") || null,
    max_party_size: Number(formData.get("max_party_size") || 10),
    allow_plus_ones: formData.get("allow_plus_ones") === "on",
    allow_unknown_guests: formData.get("allow_unknown_guests") === "on",
    invitation_code: String(formData.get("invitation_code") || "") || null,
    visibility: String(formData.get("visibility") || "unlisted"),
    cover_image_url: String(formData.get("cover_image_url") || "") || null,
  };

  const password = String(formData.get("password") || "");
  const extra: Record<string, unknown> = { ...payload };
  if (password) extra.password_hash = await hashSecret(password);
  if (formData.get("clear_password") === "on") extra.password_hash = null;

  const requestedSlug = slugify(String(formData.get("slug") || payload.title));
  extra.slug = await uniqueSlug(supabase, requestedSlug, eventId);

  const { error } = await supabase
    .from("events")
    .update(extra)
    .eq("id", eventId)
    .eq("owner_id", user.id);

  if (error) {
    if (error.message.toLowerCase().includes("unique") || error.code === "23505") {
      return { error: "That invitation URL is already taken. Try a different slug." };
    }
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/events/${eventId}/edit`);
  return { ok: true };
}

export async function publishEvent(eventId: string) {
  const { supabase, user } = await requireUser();
  const { data: event, error: loadError } = await supabase
    .from("events")
    .select("*")
    .eq("id", eventId)
    .eq("owner_id", user.id)
    .single();
  if (loadError || !event) return { error: "Event not found." };

  let slug = event.slug as string | null;
  if (!slug) {
    slug = await uniqueSlug(supabase, event.title as string, eventId);
  }

  const { error } = await supabase
    .from("events")
    .update({ status: "published", published_at: new Date().toISOString(), slug })
    .eq("id", eventId);

  if (error) {
    if (error.code === "23505") {
      return { error: "That invitation URL is already taken. Change the slug in settings and try again." };
    }
    return { error: error.message };
  }
  revalidatePath(`/invite/${slug}`);
  return { ok: true, slug };
}

export async function unpublishEvent(eventId: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("events")
    .update({ status: "draft" })
    .eq("id", eventId)
    .eq("owner_id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deleteEvent(eventId: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("events").delete().eq("id", eventId).eq("owner_id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function duplicateEvent(eventId: string) {
  const { supabase, user } = await requireUser();
  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("id", eventId)
    .eq("owner_id", user.id)
    .single();
  const { data: page } = await supabase
    .from("event_pages")
    .select("*")
    .eq("event_id", eventId)
    .single();
  if (!event) return { error: "Event not found." };

  const slug = await uniqueSlug(supabase, `${event.title} copy`);
  const { data: copy, error } = await supabase
    .from("events")
    .insert({
      owner_id: user.id,
      event_type: event.event_type,
      title: `${event.title} (copy)`,
      host_name: event.host_name,
      description: event.description,
      slug,
      start_at: event.start_at,
      end_at: event.end_at,
      timezone: event.timezone,
      location_type: event.location_type,
      venue_name: event.venue_name,
      address: event.address,
      virtual_url: event.virtual_url,
      visibility: event.visibility,
      status: "draft",
      template_id: event.template_id,
      cover_image_url: event.cover_image_url,
      max_party_size: event.max_party_size,
      allow_plus_ones: event.allow_plus_ones,
      allow_unknown_guests: event.allow_unknown_guests,
    })
    .select("id")
    .single();

  if (error || !copy) return { error: error?.message || "Could not duplicate." };

  const config = page?.configuration
    ? clonePageConfig(page.configuration as PageConfig)
    : pageFromTemplate(event.template_id || "");

  await supabase.from("event_pages").insert({
    event_id: copy.id,
    configuration: config,
    theme: config.theme,
  });

  revalidatePath("/dashboard");
  return { id: copy.id as string };
}

export async function addEventUpdate(eventId: string, formData: FormData) {
  const { supabase, user } = await requireUser();
  const title = String(formData.get("title") || "");
  const message = String(formData.get("message") || "");
  if (!title || !message) return { error: "Title and message are required." };

  const { data: event } = await supabase
    .from("events")
    .select("id")
    .eq("id", eventId)
    .eq("owner_id", user.id)
    .single();
  if (!event) return { error: "Event not found." };

  const { error } = await supabase.from("event_updates").insert({
    event_id: eventId,
    title,
    message,
  });
  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}/edit`);
  return { ok: true };
}

function accessCookie(eventId: string) {
  return `gatherly_access_${eventId}`;
}

export async function unlockPrivateEvent(slug: string, password: string) {
  const headerList = await headers();
  const ip = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`unlock:${ip}:${slug}`, 10)) {
    return { error: "Too many attempts. Please wait a moment." };
  }

  const admin = createAdminClient();
  const { data: event } = await admin
    .from("events")
    .select("id, password_hash, status, visibility")
    .eq("slug", slug)
    .maybeSingle();

  if (!event || event.status !== "published") {
    return { error: "This invitation is not available." };
  }
  if (!event.password_hash) {
    return { error: "This invitation does not use a password." };
  }
  const ok = await verifySecret(password, event.password_hash);
  if (!ok) return { error: "That password is incorrect." };

  const cookieStore = await cookies();
  cookieStore.set(accessCookie(event.id), "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
  return { ok: true };
}

export async function loadPublicInvitation(
  slug: string,
  guestToken?: string | null,
): Promise<{ invitation?: PublicInvitation; error?: string; needsPassword?: boolean }> {
  const admin = createAdminClient();
  const { data: event } = await admin
    .from("events")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (!event || event.status !== "published") {
    return { error: "not_found" };
  }

  const cookieStore = await cookies();
  const unlocked = cookieStore.get(accessCookie(event.id))?.value === "1";

  let guest = null;
  if (guestToken) {
    const { data } = await admin
      .from("guests")
      .select("id, name, email, party_size, invitation_status")
      .eq("event_id", event.id)
      .eq("invitation_token", guestToken)
      .maybeSingle();
    guest = data;
    if (guest && guest.invitation_status === "not_sent") {
      await admin.from("guests").update({ invitation_status: "viewed" }).eq("id", guest.id);
    }
  }

  const canView =
    event.visibility === "public" ||
    event.visibility === "unlisted" ||
    unlocked ||
    Boolean(guest);

  if (!canView) {
    return { needsPassword: true };
  }

  const [{ data: page }, { data: questions }, { data: updates }] = await Promise.all([
    admin.from("event_pages").select("*").eq("event_id", event.id).single(),
    admin.from("rsvp_questions").select("*").eq("event_id", event.id).order("display_order"),
    admin.from("event_updates").select("*").eq("event_id", event.id).order("published_at", { ascending: false }),
  ]);

  if (!page) return { error: "not_found" };

  return {
    invitation: {
      event: sanitizeEvent(event as EventRow),
      page: page,
      questions: (questions || []) as RsvpQuestionRow[],
      updates: (updates || []) as EventUpdateRow[],
      guest,
    },
  };
}

export async function recordInvitationView(eventId: string, guestId?: string | null) {
  try {
    const admin = createAdminClient();
    const cookieStore = await cookies();
    let sessionId = cookieStore.get("gatherly_sid")?.value;
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      cookieStore.set("gatherly_sid", sessionId, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 365,
        path: "/",
      });
    }
    await admin.from("analytics_events").insert({
      event_id: eventId,
      guest_id: guestId || null,
      event_type: "view",
      session_id: sessionId,
    });
  } catch {
    // Analytics should never block the invitation.
  }
}
