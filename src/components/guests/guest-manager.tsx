"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  addGuest,
  deleteGuest,
  deleteRsvpQuestion,
  importGuestsCsv,
  saveRsvpQuestion,
} from "@/app/actions/guests";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { siteUrl } from "@/lib/supabase/env";
import type { GuestRow, RsvpQuestionRow, RsvpRow } from "@/types/database";

export function GuestManager({
  eventId,
  slug,
  guests,
  rsvps,
  questions,
}: {
  eventId: string;
  slug: string | null;
  guests: GuestRow[];
  rsvps: RsvpRow[];
  questions: RsvpQuestionRow[];
}) {
  const router = useRouter();
  const rsvpByEmail = new Map(rsvps.map((row) => [row.email?.toLowerCase(), row]));

  async function copyLink(token: string) {
    if (!slug) {
      toast.error("Publish the invitation before sharing guest links.");
      return;
    }
    const url = `${siteUrl()}/invite/${slug}?g=${token}`;
    await navigator.clipboard.writeText(url);
    toast.success("Personalized link copied.");
  }

  async function onAdd(formData: FormData) {
    const result = await addGuest(eventId, formData);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Guest added.");
    router.refresh();
  }

  async function onImport(formData: FormData) {
    const result = await importGuestsCsv(eventId, String(formData.get("csv") || ""));
    if (result.error) {
      toast.error(result.error);
      return;
    }
    toast.success(`Imported ${result.count} guests.`);
    router.refresh();
  }

  async function onExport() {
    const header = "name,email,phone,party_name,party_size,status";
    const lines = guests.map((guest) => {
      const rsvp = guest.email ? rsvpByEmail.get(guest.email.toLowerCase()) : undefined;
      return [
        guest.name,
        guest.email || "",
        guest.phone || "",
        guest.party_name || "",
        guest.party_size,
        rsvp?.status || guest.invitation_status,
      ].join(",");
    });
    const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "guests.csv";
    link.click();
  }

  return (
    <div className="space-y-10">
      <section className="grid gap-8 lg:grid-cols-2">
        <form action={onAdd} className="space-y-3 rounded-3xl border bg-card p-6">
          <h2 className="text-2xl">Add guest</h2>
          <div className="space-y-1.5">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" name="phone" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="party_name">Household</Label>
            <Input id="party_name" name="party_name" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="party_size">Party size</Label>
            <Input id="party_size" name="party_size" type="number" defaultValue={1} />
          </div>
          <Button type="submit">Add</Button>
        </form>
        <form action={onImport} className="space-y-3 rounded-3xl border bg-card p-6">
          <h2 className="text-2xl">CSV import</h2>
          <p className="text-sm text-muted-foreground">
            Columns: name, email, phone, party_name, party_size
          </p>
          <Textarea name="csv" rows={8} placeholder="name,email,phone,party_name,party_size" />
          <div className="flex gap-2">
            <Button type="submit">Import</Button>
            <Button type="button" variant="outline" onClick={onExport}>
              Export CSV
            </Button>
          </div>
        </form>
      </section>

      <section className="rounded-3xl border bg-card p-6">
        <h2 className="mb-4 text-2xl">Custom RSVP questions</h2>
        <form
          action={async (formData) => {
            const result = await saveRsvpQuestion(eventId, formData);
            if (result.error) toast.error(result.error);
            else {
              toast.success("Question added.");
              router.refresh();
            }
          }}
          className="mb-6 grid gap-3 sm:grid-cols-2"
        >
          <Input name="question" placeholder="Question" required />
          <select name="question_type" className="h-8 rounded-lg border px-2 text-sm">
            <option value="text">Text</option>
            <option value="long_text">Long text</option>
            <option value="yes_no">Yes / No</option>
            <option value="multiple_choice">Multiple choice</option>
            <option value="dropdown">Dropdown</option>
            <option value="checkbox">Checkbox</option>
            <option value="number">Number</option>
          </select>
          <Textarea name="options" placeholder="Options, one per line" className="sm:col-span-2" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="required" /> Required
          </label>
          <Button type="submit">Add question</Button>
        </form>
        {questions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No custom questions yet.</p>
        ) : (
          <ul className="space-y-2">
            {questions.map((question) => (
              <li key={question.id} className="flex items-center justify-between gap-3 text-sm">
                <span>
                  {question.question}{" "}
                  <span className="text-muted-foreground">({question.question_type})</span>
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    await deleteRsvpQuestion(eventId, question.id);
                    router.refresh();
                  }}
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-2xl">Guest list</h2>
        {guests.length === 0 ? (
          <p className="text-muted-foreground">No guests yet. Add someone or import a CSV.</p>
        ) : (
          <div className="overflow-x-auto rounded-3xl border bg-card">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b text-muted-foreground">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Household</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">RSVP</th>
                  <th className="p-3" />
                </tr>
              </thead>
              <tbody>
                {guests.map((guest) => {
                  const rsvp = guest.email ? rsvpByEmail.get(guest.email.toLowerCase()) : undefined;
                  return (
                    <tr key={guest.id} className="border-b last:border-0">
                      <td className="p-3">{guest.name}</td>
                      <td className="p-3">{guest.email}</td>
                      <td className="p-3">{guest.party_name}</td>
                      <td className="p-3 capitalize">{guest.invitation_status.replace("_", " ")}</td>
                      <td className="p-3">{rsvp?.status || "—"}</td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => copyLink(guest.invitation_token)}>
                            Copy link
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={async () => {
                              await deleteGuest(eventId, guest.id);
                              router.refresh();
                            }}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
