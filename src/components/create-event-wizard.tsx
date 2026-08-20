"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { createEvent } from "@/app/actions/events";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EVENT_TYPES, LOCATION_TYPES, TIMEZONES } from "@/lib/constants";
import { STARTERS, TEMPLATES } from "@/lib/templates/catalog";
import { cn } from "@/lib/utils";

export function CreateEventWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const presetTemplate = searchParams.get("template") || "";
  const [step, setStep] = useState(presetTemplate ? 2 : 1);
  const [pending, setPending] = useState(false);
  const [templateId, setTemplateId] = useState(presetTemplate);
  const [starterId, setStarterId] = useState("");

  async function onSubmit(formData: FormData) {
    setPending(true);
    if (templateId) formData.set("template_id", templateId);
    if (starterId) formData.set("starter_id", starterId);
    const result = await createEvent(formData);
    setPending(false);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    router.push(`/events/${result.id}/edit`);
  }

  return (
    <form action={onSubmit} className="space-y-8">
      <div className={step === 1 ? "grid gap-4 sm:grid-cols-2" : "hidden"}>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="title">Event name</Label>
            <Input id="title" name="title" placeholder="Emma and Daniel’s wedding" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="event_type">Event type</Label>
            <select
              id="event_type"
              name="event_type"
              className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
              defaultValue="wedding"
            >
              {EVENT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="host_name">Host name</Label>
            <Input id="host_name" name="host_name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="start_date">Date</Label>
            <Input id="start_date" name="start_date" type="date" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="start_time">Start time</Label>
            <Input id="start_time" name="start_time" type="time" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="end_time">End time</Label>
            <Input id="end_time" name="end_time" type="time" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="timezone">Time zone</Label>
            <select
              id="timezone"
              name="timezone"
              className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
              defaultValue="America/New_York"
            >
              {TIMEZONES.map((zone) => (
                <option key={zone} value={zone}>
                  {zone}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="location_type">Location type</Label>
            <select
              id="location_type"
              name="location_type"
              className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
              defaultValue="physical"
            >
              {LOCATION_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="venue_name">Venue</Label>
            <Input id="venue_name" name="venue_name" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="address">Address</Label>
            <Input id="address" name="address" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" rows={4} />
          </div>
          <p className="sm:col-span-2 text-sm text-muted-foreground">
            You can skip any field and finish it later. Everything autosaves in the editor.
          </p>
          <Button type="button" onClick={() => setStep(2)}>
            Continue
          </Button>
        </div>
      <div className={step === 2 ? "space-y-8" : "hidden"}>
          <div>
            <h2 className="text-2xl">Choose a template</h2>
            <p className="text-sm text-muted-foreground">Or start from scratch with a simple layout.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {TEMPLATES.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => {
                    setTemplateId(template.id);
                    setStarterId("");
                  }}
                  className={cn(
                    "overflow-hidden rounded-2xl border text-left",
                    templateId === template.id && "border-primary ring-2 ring-primary/30",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={template.previewUrl} alt="" className="aspect-[4/3] w-full object-cover" />
                  <div className="p-3">
                    <p className="font-medium">{template.name}</p>
                    <p className="text-xs capitalize text-muted-foreground">
                      {template.category.replace("_", " ")} · {template.isPremium ? "Premium" : "Free"}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
          <div>
            <h2 className="text-2xl">Start from scratch</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {STARTERS.map((starter) => (
                <button
                  key={starter.id}
                  type="button"
                  onClick={() => {
                    setStarterId(starter.id);
                    setTemplateId("");
                  }}
                  className={cn(
                    "rounded-2xl border p-4 text-left",
                    starterId === starter.id && "border-primary ring-2 ring-primary/30",
                  )}
                >
                  <p className="font-medium">{starter.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{starter.description}</p>
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Creating…" : "Open editor"}
            </Button>
          </div>
        </div>
    </form>
  );
}
