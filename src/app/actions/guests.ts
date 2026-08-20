"use server";

import { revalidatePath } from "next/cache";
import { nanoid } from "nanoid";
import { requireUser } from "@/lib/auth";
import type { QuestionType } from "@/types/database";

function parseCsv(text: string) {
  const lines = text.trim().split(/\r?\n/);
  if (!lines.length) return [];
  const headers = lines[0].split(",").map((value) => value.trim().toLowerCase());
  return lines.slice(1).map((line) => {
    const cols = line.split(",").map((value) => value.trim().replace(/^"|"$/g, ""));
    const row: Record<string, string> = {};
    headers.forEach((header, index) => {
      row[header] = cols[index] || "";
    });
    return row;
  });
}

export async function addGuest(eventId: string, formData: FormData) {
  const { supabase, user } = await requireUser();
  const { data: event } = await supabase
    .from("events")
    .select("id")
    .eq("id", eventId)
    .eq("owner_id", user.id)
    .single();
  if (!event) return { error: "Event not found." };

  const { error } = await supabase.from("guests").insert({
    event_id: eventId,
    name: String(formData.get("name") || "").trim(),
    email: String(formData.get("email") || "").trim() || null,
    phone: String(formData.get("phone") || "").trim() || null,
    party_name: String(formData.get("party_name") || "").trim() || null,
    party_size: Number(formData.get("party_size") || 1),
    notes: String(formData.get("notes") || "").trim() || null,
    invitation_token: nanoid(16),
    invitation_status: "not_sent",
  });
  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}/guests`);
  return { ok: true };
}

export async function importGuestsCsv(eventId: string, csv: string) {
  const { supabase, user } = await requireUser();
  const { data: event } = await supabase
    .from("events")
    .select("id")
    .eq("id", eventId)
    .eq("owner_id", user.id)
    .single();
  if (!event) return { error: "Event not found." };

  const rows = parseCsv(csv).filter((row) => row.name || row.email);
  if (!rows.length) return { error: "No guest rows found. Include a name column." };

  const payload = rows.map((row) => ({
    event_id: eventId,
    name: row.name || row.guest || "Guest",
    email: row.email || null,
    phone: row.phone || null,
    party_name: row.party || row.household || row.party_name || null,
    party_size: Number(row.party_size || row.guests || 1) || 1,
    invitation_token: nanoid(16),
    invitation_status: "not_sent" as const,
  }));

  const { error } = await supabase.from("guests").insert(payload);
  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}/guests`);
  return { ok: true, count: payload.length };
}

export async function deleteGuest(eventId: string, guestId: string) {
  const { supabase, user } = await requireUser();
  const { data: event } = await supabase
    .from("events")
    .select("id")
    .eq("id", eventId)
    .eq("owner_id", user.id)
    .single();
  if (!event) return { error: "Event not found." };
  const { error } = await supabase.from("guests").delete().eq("id", guestId).eq("event_id", eventId);
  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}/guests`);
  return { ok: true };
}

export async function saveRsvpQuestion(eventId: string, formData: FormData) {
  const { supabase, user } = await requireUser();
  const { data: event } = await supabase
    .from("events")
    .select("id")
    .eq("id", eventId)
    .eq("owner_id", user.id)
    .single();
  if (!event) return { error: "Event not found." };

  const options = String(formData.get("options") || "")
    .split("\n")
    .map((value) => value.trim())
    .filter(Boolean);

  const { error } = await supabase.from("rsvp_questions").insert({
    event_id: eventId,
    question: String(formData.get("question") || "").trim(),
    question_type: String(formData.get("question_type") || "text") as QuestionType,
    required: formData.get("required") === "on",
    options: options.length ? options : null,
    display_order: Number(formData.get("display_order") || 0),
  });
  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}/guests`);
  return { ok: true };
}

export async function deleteRsvpQuestion(eventId: string, questionId: string) {
  const { supabase, user } = await requireUser();
  const { data: event } = await supabase
    .from("events")
    .select("id")
    .eq("id", eventId)
    .eq("owner_id", user.id)
    .single();
  if (!event) return { error: "Event not found." };
  const { error } = await supabase
    .from("rsvp_questions")
    .delete()
    .eq("id", questionId)
    .eq("event_id", eventId);
  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}/guests`);
  return { ok: true };
}

export async function uploadEventImage(eventId: string, formData: FormData) {
  const { supabase, user } = await requireUser();
  const file = formData.get("file");
  if (!(file instanceof File)) return { error: "Choose an image to upload." };

  const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (!allowed.includes(file.type)) {
    return { error: "Please upload a JPG, PNG, WebP, or GIF image." };
  }
  if (file.size > 6 * 1024 * 1024) {
    return { error: "Images must be 6MB or smaller." };
  }

  const { data: event } = await supabase
    .from("events")
    .select("id")
    .eq("id", eventId)
    .eq("owner_id", user.id)
    .single();
  if (!event) return { error: "Event not found." };

  const ext = file.name.split(".").pop() || "jpg";
  const path = `${user.id}/${eventId}/${nanoid(12)}.${ext}`;
  const { error } = await supabase.storage.from("event-media").upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) return { error: error.message };

  const {
    data: { publicUrl },
  } = supabase.storage.from("event-media").getPublicUrl(path);

  await supabase.from("media").insert({
    event_id: eventId,
    owner_id: user.id,
    storage_path: path,
    media_type: "image",
  });

  return { url: publicUrl };
}
