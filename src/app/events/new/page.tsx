import type { Metadata } from "next";
import { Suspense } from "react";
import { CreateEventWizard } from "@/components/create-event-wizard";
import { SiteHeader } from "@/components/site-chrome";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Create event" };

export default function NewEventPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-6 py-12">
        <h1 className="text-5xl">Create an event</h1>
        <p className="mt-2 mb-10 text-muted-foreground">
          Tell us a little about the gathering, then pick a template or a blank canvas.
        </p>
        <Suspense>
          <CreateEventWizard />
        </Suspense>
      </main>
    </>
  );
}
