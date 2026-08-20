import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { buttonVariants } from "@/components/ui/button";
import { TEMPLATES } from "@/lib/templates/catalog";
import { EVENT_TYPES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const features = [
  {
    title: "Start from a template",
    body: "Fifteen designs across weddings, birthdays, showers, graduations, and corporate events.",
  },
  {
    title: "Or build your own",
    body: "Add sections, change colors and type, and preview on phone, tablet, and desktop.",
  },
  {
    title: "Collect RSVPs",
    body: "Meal choices, plus-ones, custom questions, and a guest list you can export.",
  },
];

const steps = [
  { n: "01", title: "Choose a template", body: "Preview a design, then make it yours." },
  { n: "02", title: "Customize & publish", body: "Edit details, photos, and the RSVP form." },
  { n: "03", title: "Share & collect replies", body: "Send a link or QR code. Watch responses arrive." },
];

const faqs = [
  {
    q: "Do guests need an account?",
    a: "No. Guests open the invitation on their phone and submit an RSVP.",
  },
  {
    q: "Can I start from scratch?",
    a: "Yes. Choose a blank canvas or a simple starter, then add only the sections you need.",
  },
  {
    q: "Are invitations private?",
    a: "You can publish publicly, keep a link unlisted, or require a password or guest link.",
  },
];

export default function HomePage() {
  const featured = TEMPLATES.slice(0, 6);

  return (
    <>
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-sm tracking-[0.25em] uppercase text-muted-foreground">Digital invitations</p>
            <h1 className="mt-4 max-w-xl text-5xl leading-[1.05] sm:text-7xl">
              Create invitations people remember.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-muted-foreground">
              Choose a professionally designed template or build your own event website. Publish a
              beautiful page, share it in a message, and collect RSVPs without another spreadsheet.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className={cn(buttonVariants({ size: "lg" }))}>
                Create an invitation
              </Link>
              <Link href="/templates" className={cn(buttonVariants({ size: "lg", variant: "outline" }))}>
                Explore templates
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {featured.slice(0, 4).map((template) => (
              <Link
                key={template.id}
                href={`/templates/${template.key}`}
                className="group overflow-hidden rounded-3xl bg-card shadow-sm"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={template.previewUrl}
                  alt={template.name}
                  className="aspect-[3/4] w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </Link>
            ))}
          </div>
        </section>

        <section className="border-y bg-card/60">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <h2 className="text-4xl">For every kind of gathering</h2>
            <div className="mt-8 flex flex-wrap gap-2">
              {EVENT_TYPES.filter((type) =>
                ["wedding", "birthday", "baby_shower", "graduation", "corporate", "engagement", "anniversary", "custom"].includes(
                  type.value,
                ),
              ).map((type) => (
                <Link
                  key={type.value}
                  href={`/templates?category=${type.value === "custom" ? "" : type.value}`}
                  className="rounded-full border bg-background px-4 py-2 text-sm hover:border-primary"
                >
                  {type.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="text-4xl">How it works</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.n} className="rounded-3xl bg-card p-8">
                <p className="text-sm tracking-[0.2em] text-muted-foreground">{step.n}</p>
                <h3 className="mt-3 text-2xl">{step.title}</h3>
                <p className="mt-3 text-muted-foreground">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-20">
          <div className="mb-10 flex items-end justify-between">
            <h2 className="text-4xl">Popular templates</h2>
            <Link href="/templates" className="text-sm underline">
              View all
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((template) => (
              <Link key={template.id} href={`/templates/${template.key}`} className="group">
                <div className="overflow-hidden rounded-3xl bg-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={template.previewUrl}
                    alt=""
                    className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium">{template.name}</p>
                    <p className="text-sm capitalize text-muted-foreground">{template.category.replace("_", " ")}</p>
                  </div>
                  {template.isPremium ? (
                    <span className="text-xs tracking-wide uppercase text-muted-foreground">Premium</span>
                  ) : (
                    <span className="text-xs tracking-wide uppercase text-muted-foreground">Free</span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="border-y bg-card/60">
          <div className="mx-auto grid max-w-6xl gap-8 px-6 py-20 md:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.title}>
                <h3 className="text-2xl">{feature.title}</h3>
                <p className="mt-3 text-muted-foreground">{feature.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-6 py-20">
          <h2 className="text-4xl">Questions</h2>
          <div className="mt-10 space-y-8">
            {faqs.map((item) => (
              <div key={item.q}>
                <h3 className="text-xl">{item.q}</h3>
                <p className="mt-2 text-muted-foreground">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="px-6 pb-24">
          <div className="mx-auto max-w-6xl rounded-[2.5rem] bg-primary px-8 py-16 text-primary-foreground">
            <h2 className="max-w-xl text-4xl sm:text-5xl">Your next event deserves more than a forwarded PDF.</h2>
            <Link
              href="/register"
              className={cn(
                buttonVariants({ size: "lg", variant: "secondary" }),
                "mt-8",
              )}
            >
              Start free
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
