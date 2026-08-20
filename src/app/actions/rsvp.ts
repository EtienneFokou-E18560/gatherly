"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/security";
import type { RsvpStatus } from "@/types/database";

export async function submitRsvp(formData: FormData) {
  const headerList = await headers();
  const ip = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`rsvp:${ip}`, 6, 60_000)) {
    return { error: "Too many RSVPs from this network. Please try again shortly." };
  }

  const eventId = String(formData.get("event_id") || "");
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const phone = String(formData.get("phone") || "").trim();
  const status = String(formData.get("status") || "") as RsvpStatus;
  const guestCount = Number(formData.get("guest_count") || 1);
  const message = String(formData.get("message") || "").trim();
  const invitationCode = String(formData.get("invitation_code") || "").trim();
  const guestId = String(formData.get("guest_id") || "") || null;

  if (!eventId || !name || !email || !["yes", "no", "maybe"].includes(status)) {
    return { error: "Please complete your name, email, and attendance." };
  }

  const admin = createAdminClient();
  const { data: event } = await admin.from("events").select("*").eq("id", eventId).single();
  if (!event || event.status !== "published") {
    return { error: "This invitation is not accepting responses." };
  }

  if (event.rsvp_deadline && new Date(event.rsvp_deadline).getTime() < Date.now()) {
    return { error: "The RSVP deadline has passed." };
  }

  if (event.invitation_code && event.invitation_code !== invitationCode) {
    return { error: "That invitation code is not valid." };
  }

  if (!event.allow_unknown_guests && !guestId) {
    const { data: listed } = await admin
      .from("guests")
      .select("id")
      .eq("event_id", eventId)
      .ilike("email", email)
      .maybeSingle();
    if (!listed) {
      return { error: "This event is invite-only. Use the link from your invitation." };
    }
  }

  if (event.max_party_size && guestCount > event.max_party_size) {
    return { error: `Party size cannot exceed ${event.max_party_size}.` };
  }
  if (!event.allow_plus_ones && guestCount > 1) {
    return { error: "Plus-ones are not enabled for this event." };
  }

  const { data: existing } = await admin
    .from("rsvps")
    .select("id")
    .eq("event_id", eventId)
    .ilike("email", email)
    .maybeSingle();

  let rsvpId = existing?.id as string | undefined;
  if (existing) {
    const { error } = await admin
      .from("rsvps")
      .update({
        attendee_name: name,
        phone: phone || null,
        status,
        guest_count: guestCount,
        message: message || null,
        guest_id: guestId,
        submitted_at: new Date().toISOString(),
      })
      .eq("id", existing.id);
    if (error) return { error: error.message };
    await admin.from("rsvp_answers").delete().eq("rsvp_id", existing.id);
  } else {
    const { data, error } = await admin
      .from("rsvps")
      .insert({
        event_id: eventId,
        guest_id: guestId,
        attendee_name: name,
        email,
        phone: phone || null,
        status,
        guest_count: guestCount,
        message: message || null,
      })
      .select("id")
      .single();
    if (error) return { error: error.message };
    rsvpId = data.id;
  }

  if (!rsvpId) return { error: "Could not save your RSVP." };

  const { data: questions } = await admin
    .from("rsvp_questions")
    .select("*")
    .eq("event_id", eventId);

  const answers =
    questions
      ?.map((question) => {
        const raw = formData.getAll(`q_${question.id}`).map(String).filter(Boolean);
        if (question.required && raw.length === 0) return { missing: true as const, question };
        return {
          missing: false as const,
          row: {
            rsvp_id: rsvpId,
            question_id: question.id,
            answer: raw.join(", "),
          },
        };
      }) ?? [];

  if (answers.some((item) => "missing" in item && item.missing)) {
    return { error: "Please answer all required questions." };
  }

  const rows = answers.flatMap((item) => ("row" in item && item.row ? [item.row] : []));
  if (rows.length) {
    await admin.from("rsvp_answers").insert(rows);
  }

  if (guestId) {
    const mapped =
      status === "yes" ? "attending" : status === "no" ? "declined" : "maybe";
    await admin.from("guests").update({ invitation_status: mapped }).eq("id", guestId);
  }

  await admin.from("analytics_events").insert({
    event_id: eventId,
    guest_id: guestId,
    event_type: "rsvp_submit",
  });

  revalidatePath(`/invite/${event.slug}`);
  return { ok: true };
}
