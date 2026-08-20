import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { EmptyState } from "@/components/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { EVENT_TYPES, STYLE_TAGS } from "@/lib/constants";
import { TEMPLATES } from "@/lib/templates/catalog";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Templates",
  description: "Browse invitation templates for weddings, birthdays, showers, graduations, and more.",
};

export default async function TemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; style?: string; q?: string; tier?: string }>;
}) {
  const params = await searchParams;
  const query = (params.q || "").toLowerCase();
  const category = params.category || "";
  const style = params.style || "";
  const tier = params.tier || "";

  const filtered = TEMPLATES.filter((template) => {
    if (category && template.category !== category) return false;
    if (style && !template.tags.includes(style)) return false;
    if (tier === "free" && template.isPremium) return false;
    if (tier === "premium" && !template.isPremium) return false;
    if (query) {
      const hay = `${template.name} ${template.description} ${template.tags.join(" ")}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const hrefFor = (next: Record<string, string>) => {
    const merged = new URLSearchParams();
    const all = { category, style, q: query, tier, ...next };
    Object.entries(all).forEach(([key, value]) => {
      if (value) merged.set(key, value);
    });
    const qs = merged.toString();
    return qs ? `/templates?${qs}` : "/templates";
  };

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <h1 className="text-5xl">Template gallery</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Preview a design on any device, then customize it for your event. Starting from scratch is
          available when you create an event.
        </p>

        <form className="mt-8 flex flex-wrap gap-3" action="/templates">
          <input
            name="q"
            defaultValue={query}
            placeholder="Search templates"
            className="h-10 min-w-[16rem] flex-1 rounded-lg border border-input bg-background px-3 text-sm"
          />
          <button type="submit" className={cn(buttonVariants())}>
            Search
          </button>
        </form>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link href={hrefFor({ category: "" })} className={cn(buttonVariants({ variant: category ? "outline" : "secondary", size: "sm" }))}>
            All events
          </Link>
          {EVENT_TYPES.filter((type) =>
            ["wedding", "birthday", "baby_shower", "graduation", "corporate"].includes(type.value),
          ).map((type) => (
            <Link
              key={type.value}
              href={hrefFor({ category: type.value })}
              className={cn(
                buttonVariants({
                  variant: category === type.value ? "secondary" : "outline",
                  size: "sm",
                }),
              )}
            >
              {type.label}
            </Link>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={hrefFor({ tier: "" })} className="text-xs text-muted-foreground underline">
            All
          </Link>
          <Link href={hrefFor({ tier: "free" })} className="text-xs text-muted-foreground underline">
            Free
          </Link>
          <Link href={hrefFor({ tier: "premium" })} className="text-xs text-muted-foreground underline">
            Premium
          </Link>
          {STYLE_TAGS.map((tag) => (
            <Link
              key={tag}
              href={hrefFor({ style: tag })}
              className={cn(
                "rounded-full border px-3 py-1 text-xs capitalize",
                style === tag && "border-primary text-primary",
              )}
            >
              {tag}
            </Link>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="mt-12">
            <EmptyState
              title="No templates found"
              description="Try another event type, style, or search term."
              actionHref="/templates"
              actionLabel="Clear filters"
            />
          </div>
        ) : (
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((template) => (
              <article key={template.id} className="overflow-hidden rounded-3xl bg-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={template.previewUrl} alt="" className="aspect-[4/3] w-full object-cover" />
                <div className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl">{template.name}</h2>
                      <p className="text-sm capitalize text-muted-foreground">
                        {template.category.replace("_", " ")}
                      </p>
                    </div>
                    <span className="text-xs tracking-wide uppercase text-muted-foreground">
                      {template.isPremium ? "Premium" : "Free"}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{template.description}</p>
                  <div className="flex gap-2">
                    <Link
                      href={`/templates/${template.key}`}
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                    >
                      Preview
                    </Link>
                    <Link
                      href={`/events/new?template=${template.id}`}
                      className={cn(buttonVariants({ size: "sm" }))}
                    >
                      Use template
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
