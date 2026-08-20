"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export function AuthForm({
  mode,
}: {
  mode: "login" | "register" | "forgot";
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/dashboard";
  const [pending, setPending] = useState(false);

  if (!isSupabaseConfigured()) {
    return (
      <p className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">
        Add your Supabase URL and anon key to <code>.env.local</code> to enable accounts.
      </p>
    );
  }

  async function onSubmit(formData: FormData) {
    setPending(true);
    try {
      const supabase = createClient();
      const email = String(formData.get("email") || "");
      const password = String(formData.get("password") || "");
      const fullName = String(formData.get("full_name") || "");

      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/login`,
        });
        if (error) throw error;
        toast.success("Check your email for a reset link.");
        return;
      }

      if (mode === "register") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;
        toast.success("Account created. Check your email if confirmation is required.");
        router.push(next);
        router.refresh();
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      router.push(next);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form action={onSubmit} className="space-y-4">
      {mode === "register" ? (
        <div className="space-y-2">
          <Label htmlFor="full_name">Full name</Label>
          <Input id="full_name" name="full_name" autoComplete="name" />
        </div>
      ) : null}
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required autoComplete="email" />
      </div>
      {mode !== "forgot" ? (
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete={mode === "register" ? "new-password" : "current-password"}
          />
        </div>
      ) : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending
          ? "Please wait…"
          : mode === "login"
            ? "Log in"
            : mode === "register"
              ? "Create account"
              : "Send reset link"}
      </Button>
      <div className="text-center text-sm text-muted-foreground">
        {mode === "login" ? (
          <>
            <Link href="/forgot-password" className="underline">
              Forgot password
            </Link>
            <span className="mx-2">·</span>
            <Link href="/register" className="underline">
              Create an account
            </Link>
          </>
        ) : (
          <Link href="/login" className="underline">
            Back to log in
          </Link>
        )}
      </div>
    </form>
  );
}
