import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { SiteHeader } from "@/components/site-chrome";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-16">
        <h1 className="text-4xl">Reset password</h1>
        <p className="mt-2 mb-8 text-muted-foreground">
          We’ll email you a link to choose a new password.
        </p>
        <Suspense>
          <AuthForm mode="forgot" />
        </Suspense>
      </main>
    </>
  );
}
