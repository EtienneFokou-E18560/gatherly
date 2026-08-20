import { notFound } from "next/navigation";
import { EditorShell } from "@/components/editor/editor-shell";
import { requireUser } from "@/lib/auth";
import { DEFAULT_THEME, type PageConfig } from "@/lib/page-schema";
import type { EventRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function EditEventPage({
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

  const { data: page } = await supabase
    .from("event_pages")
    .select("*")
    .eq("event_id", id)
    .maybeSingle();

  const config = (page?.configuration as PageConfig | null) ?? {
    theme: DEFAULT_THEME,
    sections: [],
  };

  return <EditorShell event={event as EventRow} initialConfig={config} />;
}
