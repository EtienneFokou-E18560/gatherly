"use client";

import { useState } from "react";
import { toast } from "sonner";
import { submitRsvp } from "@/app/actions/rsvp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { RsvpQuestionRow } from "@/types/database";

export function RsvpForm({
  eventId,
  guestId,
  guestName,
  guestEmail,
  questions,
  requireCode,
  themeColor,
}: {
  eventId: string;
  guestId?: string | null;
  guestName?: string | null;
  guestEmail?: string | null;
  questions: RsvpQuestionRow[];
  requireCode: boolean;
  themeColor: string;
}) {
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  if (done) {
    return (
      <div className="rounded-2xl border border-current/15 px-5 py-8">
        <h3 className="text-2xl">Thank you</h3>
        <p className="mt-2 opacity-80">Your response has been received.</p>
      </div>
    );
  }

  async function onSubmit(formData: FormData) {
    setPending(true);
    formData.set("event_id", eventId);
    if (guestId) formData.set("guest_id", guestId);
    const result = await submitRsvp(formData);
    setPending(false);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    setDone(true);
  }

  return (
    <form action={onSubmit} className="space-y-4 text-left">
      <div className="space-y-1.5">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" required defaultValue={guestName || ""} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required defaultValue={guestEmail || ""} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="phone">Phone (optional)</Label>
        <Input id="phone" name="phone" type="tel" />
      </div>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Will you attend?</legend>
        <label className="flex items-center gap-2">
          <input type="radio" name="status" value="yes" required /> Yes
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" name="status" value="no" /> No
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" name="status" value="maybe" /> Maybe
        </label>
      </fieldset>
      <div className="space-y-1.5">
        <Label htmlFor="guest_count">Number of guests</Label>
        <Input id="guest_count" name="guest_count" type="number" min={1} defaultValue={1} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="message">Message to host</Label>
        <Textarea id="message" name="message" rows={3} />
      </div>
      {requireCode ? (
        <div className="space-y-1.5">
          <Label htmlFor="invitation_code">Invitation code</Label>
          <Input id="invitation_code" name="invitation_code" />
        </div>
      ) : null}
      {questions.map((question) => (
        <div key={question.id} className="space-y-1.5">
          <Label htmlFor={`q_${question.id}`}>
            {question.question}
            {question.required ? " *" : ""}
          </Label>
          {question.question_type === "long_text" ? (
            <Textarea id={`q_${question.id}`} name={`q_${question.id}`} required={question.required} />
          ) : question.question_type === "yes_no" ? (
            <select
              id={`q_${question.id}`}
              name={`q_${question.id}`}
              required={question.required}
              className="h-8 w-full rounded-lg border px-2 text-sm"
            >
              <option value="">Select</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          ) : question.question_type === "dropdown" || question.question_type === "multiple_choice" ? (
            <select
              id={`q_${question.id}`}
              name={`q_${question.id}`}
              required={question.required}
              className="h-8 w-full rounded-lg border px-2 text-sm"
            >
              <option value="">Select</option>
              {(question.options || []).map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          ) : question.question_type === "checkbox" ? (
            <div className="space-y-1">
              {(question.options || []).map((option) => (
                <label key={option} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name={`q_${question.id}`} value={option} />
                  {option}
                </label>
              ))}
            </div>
          ) : (
            <Input
              id={`q_${question.id}`}
              name={`q_${question.id}`}
              type={question.question_type === "number" ? "number" : "text"}
              required={question.required}
            />
          )}
        </div>
      ))}
      <Button type="submit" disabled={pending} style={{ backgroundColor: themeColor }}>
        {pending ? "Sending…" : "Send RSVP"}
      </Button>
    </form>
  );
}
