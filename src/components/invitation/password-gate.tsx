"use client";

import { useState } from "react";
import { toast } from "sonner";
import { unlockPrivateEvent } from "@/app/actions/events";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function PasswordGate({ slug }: { slug: string }) {
  const [pending, setPending] = useState(false);

  async function onSubmit(formData: FormData) {
    setPending(true);
    const result = await unlockPrivateEvent(slug, String(formData.get("password") || ""));
    setPending(false);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    window.location.reload();
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <h1 className="text-4xl">This invitation is private</h1>
      <p className="mt-3 mb-8 text-muted-foreground">
        Enter the event password, or open the personalized link you were sent.
      </p>
      <form action={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" required />
        </div>
        <Button type="submit" disabled={pending}>
          Continue
        </Button>
      </form>
    </main>
  );
}
