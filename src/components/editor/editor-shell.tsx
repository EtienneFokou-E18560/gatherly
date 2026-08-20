"use client";

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Redo2, Undo2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { publishEvent, saveEventPage, updateEventDetails, addEventUpdate } from "@/app/actions/events";
import { uploadEventImage } from "@/app/actions/guests";
import { InvitationRenderer } from "@/components/invitation/invitation-renderer";
import { PropertiesPanel } from "@/components/editor/properties-panel";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { INVITATION_FONTS_HREF } from "@/lib/constants";
import { BLOCK_LABELS, BLOCK_TYPES, type PageConfig } from "@/lib/page-schema";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/stores/editor-store";
import type { EventRow } from "@/types/database";

function SortableRow({ id, label }: { id: string; label: string }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  const selectedId = useEditorStore((s) => s.selectedId);
  const select = useEditorStore((s) => s.select);
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "flex items-center gap-2 rounded-lg border bg-background px-2 py-1.5 text-sm",
        selectedId === id && "border-primary",
      )}
    >
      <button type="button" className="text-muted-foreground" {...attributes} {...listeners}>
        <GripVertical className="size-4" />
      </button>
      <button type="button" className="flex-1 text-left" onClick={() => select(id)}>
        {label}
      </button>
    </div>
  );
}

export function EditorShell({
  event,
  initialConfig,
}: {
  event: EventRow;
  initialConfig: PageConfig;
}) {
  const init = useEditorStore((s) => s.init);
  const config = useEditorStore((s) => s.config);
  const selectedId = useEditorStore((s) => s.selectedId);
  const select = useEditorStore((s) => s.select);
  const device = useEditorStore((s) => s.device);
  const setDevice = useEditorStore((s) => s.setDevice);
  const addSection = useEditorStore((s) => s.addSection);
  const moveSection = useEditorStore((s) => s.moveSection);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const dirty = useEditorStore((s) => s.dirty);
  const saving = useEditorStore((s) => s.saving);
  const setSaving = useEditorStore((s) => s.setSaving);
  const markSaved = useEditorStore((s) => s.markSaved);
  const eventId = useEditorStore((s) => s.eventId);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    init(event.id, initialConfig);
  }, [event.id, initialConfig, init]);

  useEffect(() => {
    if (!dirty || !eventId) return;
    const timeout = window.setTimeout(async () => {
      setSaving(true);
      const result = await saveEventPage(eventId, useEditorStore.getState().config);
      if (result.error) toast.error(result.error);
      else markSaved();
    }, 1200);
    return () => window.clearTimeout(timeout);
  }, [config, dirty, eventId, markSaved, setSaving]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  function onDragEnd(evt: DragEndEvent) {
    const { active, over } = evt;
    if (!over || active.id === over.id) return;
    const from = config.sections.findIndex((section) => section.id === active.id);
    const to = config.sections.findIndex((section) => section.id === over.id);
    moveSection(from, to);
  }

  const widths = { desktop: "100%", tablet: "768px", mobile: "390px" };

  async function onPublish() {
    const result = await publishEvent(event.id);
    if (result.error) toast.error(result.error);
    else toast.success("Published. Share your invitation link.");
  }

  async function onUpload(formData: FormData) {
    const result = await uploadEventImage(event.id, formData);
    if (result.error) return toast.error(result.error);
    toast.success("Image uploaded. Paste the URL into a block.");
    await navigator.clipboard.writeText(result.url!);
  }

  return (
    <div className="flex h-screen flex-col bg-muted/40">
      <link rel="stylesheet" href={INVITATION_FONTS_HREF} />
      <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-background px-4 py-3">
        <div>
          <Link href="/dashboard" className="text-xs text-muted-foreground hover:underline">
            My events
          </Link>
          <h1 className="text-lg leading-tight">{event.title}</h1>
          <p className="text-xs text-muted-foreground">
            {saving ? "Saving…" : dirty ? "Unsaved changes" : "Saved"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(["mobile", "tablet", "desktop"] as const).map((item) => (
            <Button
              key={item}
              size="sm"
              variant={device === item ? "default" : "outline"}
              onClick={() => setDevice(item)}
            >
              {item}
            </Button>
          ))}
          <Button size="icon-sm" variant="outline" onClick={undo} aria-label="Undo">
            <Undo2 />
          </Button>
          <Button size="icon-sm" variant="outline" onClick={redo} aria-label="Redo">
            <Redo2 />
          </Button>
          <Link href={`/events/${event.id}/guests`} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
            Guests
          </Link>
          <Button size="sm" variant="outline" onClick={() => setSettingsOpen(true)}>
            Settings
          </Button>
          <Button size="sm" onClick={onPublish} disabled={pending}>
            Publish
          </Button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[220px_1fr_280px]">
        <aside className="hidden overflow-y-auto border-r bg-card p-3 lg:block">
          <p className="mb-3 text-xs tracking-[0.2em] uppercase text-muted-foreground">Add</p>
          <div className="mb-6 grid grid-cols-1 gap-1">
            {BLOCK_TYPES.map((type) => (
              <Button key={type} size="sm" variant="ghost" className="justify-start" onClick={() => addSection(type)}>
                {BLOCK_LABELS[type]}
              </Button>
            ))}
          </div>
          <p className="mb-3 text-xs tracking-[0.2em] uppercase text-muted-foreground">Sections</p>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={config.sections.map((section) => section.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-1">
                {config.sections.map((section) => (
                  <SortableRow
                    key={section.id}
                    id={section.id}
                    label={`${BLOCK_LABELS[section.type]}${section.hidden ? " (hidden)" : ""}`}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </aside>

        <div className="overflow-auto p-4" onClick={() => select(null)}>
          <div
            className="mx-auto overflow-hidden rounded-[2rem] bg-white shadow-xl"
            style={{ width: widths[device], maxWidth: "100%" }}
            onClick={(event) => event.stopPropagation()}
          >
            <InvitationRenderer
              config={config}
              event={{
                title: event.title,
                startAt: event.start_at,
                venue: event.venue_name,
                address: event.address,
              }}
              selectedId={selectedId}
              onSelect={select}
              previewHidden
            />
          </div>
        </div>

        <div className="hidden lg:block">
          <PropertiesPanel />
        </div>
      </div>

      <Sheet open={settingsOpen} onOpenChange={setSettingsOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Event settings</SheetTitle>
          </SheetHeader>
          <form
            className="space-y-4 p-4"
            action={(formData) => {
              startTransition(async () => {
                const result = await updateEventDetails(event.id, formData);
                if (result.error) toast.error(result.error);
                else {
                  toast.success("Settings saved.");
                  setSettingsOpen(false);
                }
              });
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" defaultValue={event.title} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="slug">Invitation URL</Label>
              <Input id="slug" name="slug" defaultValue={event.slug || ""} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="visibility">Visibility</Label>
              <select
                id="visibility"
                name="visibility"
                defaultValue={event.visibility}
                className="h-8 w-full rounded-lg border px-2 text-sm"
              >
                <option value="public">Public</option>
                <option value="unlisted">Unlisted</option>
                <option value="private">Private</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Access password</Label>
              <Input id="password" name="password" type="password" placeholder="Leave blank to keep current" />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="allow_plus_ones" defaultChecked={event.allow_plus_ones} />
              Allow plus-ones
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="allow_unknown_guests" defaultChecked={event.allow_unknown_guests} />
              Allow unknown guests to RSVP
            </label>
            <div className="space-y-1.5">
              <Label htmlFor="invitation_code">Invitation code</Label>
              <Input id="invitation_code" name="invitation_code" defaultValue={event.invitation_code || ""} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="max_party_size">Max party size</Label>
              <Input
                id="max_party_size"
                name="max_party_size"
                type="number"
                defaultValue={event.max_party_size || 10}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cover_image_url">Cover image URL</Label>
              <Input id="cover_image_url" name="cover_image_url" defaultValue={event.cover_image_url || ""} />
            </div>
            <div className="space-y-1.5">
              <Label>Upload image</Label>
              <input
                type="file"
                name="file"
                accept="image/*"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const data = new FormData();
                  data.set("file", file);
                  await onUpload(data);
                }}
              />
            </div>
            <Button type="submit">Save settings</Button>
          </form>
          <form
            className="space-y-3 border-t p-4"
            action={async (formData) => {
              const result = await addEventUpdate(event.id, formData);
              if (result.error) toast.error(result.error);
              else toast.success("Update published on the invitation.");
            }}
          >
            <h3 className="font-medium">Post an update</h3>
            <Input name="title" placeholder="Venue change" required />
            <textarea
              name="message"
              required
              className="min-h-20 w-full rounded-lg border border-input px-3 py-2 text-sm"
              placeholder="Share a change guests should see."
            />
            <Button type="submit" variant="outline">
              Publish update
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
