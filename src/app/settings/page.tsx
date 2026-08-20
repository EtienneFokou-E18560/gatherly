import { SiteHeader } from "@/components/site-chrome";
import { SignOutButton } from "@/components/sign-out-button";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const { supabase, user } = await requireUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-xl px-6 py-12">
        <h1 className="text-5xl">Account</h1>
        <dl className="mt-8 space-y-4 rounded-3xl border bg-card p-6 text-sm">
          <div>
            <dt className="text-muted-foreground">Email</dt>
            <dd>{user.email}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Name</dt>
            <dd>{profile?.full_name || "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Plan</dt>
            <dd className="capitalize">{profile?.plan || "free"}</dd>
          </div>
        </dl>
        <p className="mt-6 text-sm text-muted-foreground">
          Billing is not enabled in this release. Subscription fields are ready for Stripe later.
          Free invitations include a Gatherly footer.
        </p>
        <div className="mt-6">
          <SignOutButton />
        </div>
      </main>
    </>
  );
}
