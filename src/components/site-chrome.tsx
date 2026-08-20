import Link from "next/link";
import { getUser } from "@/lib/auth";
import { buttonVariants } from "@/components/ui/button";
import { SignOutButton } from "@/components/sign-out-button";
import { cn } from "@/lib/utils";

export async function SiteHeader() {
  const { user } = await getUser();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <Link href="/" className="font-heading text-2xl tracking-tight">
          Gatherly
        </Link>
        <nav className="flex items-center gap-6 text-sm">
          <Link href="/templates" className="text-muted-foreground hover:text-foreground">
            Templates
          </Link>
          {user ? (
            <>
              <Link href="/settings" className="text-muted-foreground hover:text-foreground">
                Account
              </Link>
              <Link href="/dashboard" className={cn(buttonVariants({ size: "sm" }))}>
                My events
              </Link>
              <SignOutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="text-muted-foreground hover:text-foreground">
                Log in
              </Link>
              <Link href="/register" className={cn(buttonVariants({ size: "sm" }))}>
                Create an invitation
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-10 text-sm text-muted-foreground">
        <p>Gatherly — invitations people remember.</p>
        <div className="flex gap-6">
          <Link href="/templates">Templates</Link>
          <Link href="/login">Log in</Link>
        </div>
      </div>
    </footer>
  );
}
