import type { ReactNode } from "react";
import Link from "next/link";
import { Countdown } from "@/components/invitation/countdown";
import {
  radiusClass,
  type BlockPropsMap,
  type PageConfig,
  type Section,
  type Theme,
} from "@/lib/page-schema";
import { cn } from "@/lib/utils";

export type InvitationEventContext = {
  title: string;
  startAt?: string | null;
  venue?: string | null;
  address?: string | null;
};

type RendererProps = {
  config: PageConfig;
  event?: InvitationEventContext;
  rsvpSlot?: ReactNode;
  updates?: { title: string; message: string; published_at: string }[];
  branded?: boolean;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  previewHidden?: boolean;
};

function fontStack(name: string) {
  return `"${name}", ui-sans-serif, system-ui, sans-serif`;
}

function buttonRadius(theme: Theme) {
  if (theme.buttonStyle === "pill" || theme.borderRadius === "full") return "999px";
  return radiusClass(theme);
}

function SectionShell({
  section,
  theme,
  selectedId,
  onSelect,
  children,
}: {
  section: Section;
  theme: Theme;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  children: ReactNode;
}) {
  const alignment = section.style?.alignment ?? "center";
  const align =
    alignment === "left"
      ? "items-start text-left"
      : alignment === "right"
        ? "items-end text-right"
        : "items-center text-center";

  return (
    <section
      id={section.id}
      data-section-id={section.id}
      // Only the editor (a client component) passes onSelect. Server pages
      // (template previews, public invitations) must not get a handler, or
      // React refuses to render them.
      onClick={
        onSelect
          ? (event) => {
              event.stopPropagation();
              onSelect(section.id);
            }
          : undefined
      }
      className={cn(
        "relative mx-auto w-full max-w-3xl px-6 py-12",
        onSelect && "cursor-pointer rounded-xl",
        selectedId === section.id && "ring-2 ring-offset-4",
        align,
        "flex flex-col",
      )}
      style={{
        backgroundColor: section.style?.backgroundColor,
        color: section.style?.textColor ?? theme.text,
        paddingTop: section.style?.padding,
        paddingBottom: section.style?.padding,
        fontFamily: fontStack(theme.bodyFont),
      }}
    >
      {children}
    </section>
  );
}

function HeroBlock({
  props,
  theme,
}: {
  props: BlockPropsMap["hero"];
  theme: Theme;
}) {
  return (
    <div className="relative isolate min-h-[70vh] overflow-hidden text-white">
      {props.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={props.imageUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(160deg, ${theme.primary}, ${theme.accent})` }}
        />
      )}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: `rgba(0,0,0,${props.overlay ?? 0.35})` }}
      />
      <div className="relative flex min-h-[70vh] flex-col items-center justify-center px-6 py-20 text-center">
        {props.kicker ? (
          <p className="mb-4 text-xs tracking-[0.35em] uppercase opacity-90">{props.kicker}</p>
        ) : null}
        <h1
          className="max-w-3xl text-5xl leading-tight sm:text-7xl"
          style={{ fontFamily: fontStack(theme.headingFont) }}
        >
          {props.title}
        </h1>
        {props.subtitle ? (
          <p className="mt-5 max-w-xl text-lg opacity-90">{props.subtitle}</p>
        ) : null}
        {props.dateLine ? (
          <p className="mt-8 text-sm tracking-[0.25em] uppercase">{props.dateLine}</p>
        ) : null}
      </div>
    </div>
  );
}

function ThemedButton({
  theme,
  href,
  children,
}: {
  theme: Theme;
  href: string;
  children: ReactNode;
}) {
  const radius = buttonRadius(theme);
  const outline = theme.buttonStyle === "outline";
  const isHash = href.startsWith("#");
  const className = "inline-flex items-center justify-center px-6 py-3 text-sm tracking-wide transition";
  const style = {
    borderRadius: radius,
    backgroundColor: outline ? "transparent" : theme.primary,
    color: outline ? theme.primary : theme.background,
    border: `1px solid ${theme.primary}`,
  };
  if (isHash || href.startsWith("/")) {
    return (
      <a href={href} className={className} style={style}>
        {children}
      </a>
    );
  }
  return (
    <a href={href} className={className} style={style} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

function BlockBody({
  section,
  theme,
  event,
  rsvpSlot,
}: {
  section: Section;
  theme: Theme;
  event?: InvitationEventContext;
  rsvpSlot?: ReactNode;
}) {
  const headingStyle = { fontFamily: fontStack(theme.headingFont) };

  switch (section.type) {
    case "hero":
      return <HeroBlock props={section.props as BlockPropsMap["hero"]} theme={theme} />;
    case "heading": {
      const props = section.props as BlockPropsMap["heading"];
      const Tag = (`h${props.level}` as unknown) as "h1" | "h2" | "h3";
      return (
        <Tag className="text-4xl sm:text-5xl" style={headingStyle}>
          {props.text}
        </Tag>
      );
    }
    case "text": {
      const props = section.props as BlockPropsMap["text"];
      return <p className="max-w-2xl whitespace-pre-wrap text-base leading-8 opacity-90">{props.text}</p>;
    }
    case "image": {
      const props = section.props as BlockPropsMap["image"];
      if (!props.url) {
        return <div className="h-48 w-full rounded-2xl bg-black/5" />;
      }
      return (
        <figure className="w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={props.url} alt={props.alt || ""} className="w-full rounded-2xl object-cover" />
          {props.caption ? <figcaption className="mt-3 text-sm opacity-70">{props.caption}</figcaption> : null}
        </figure>
      );
    }
    case "gallery": {
      const props = section.props as BlockPropsMap["gallery"];
      if (!props.urls.length) {
        return <p className="text-sm opacity-60">Add photos to this gallery.</p>;
      }
      return (
        <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
          {props.urls.map((url) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={url} src={url} alt="" className="aspect-square w-full rounded-xl object-cover" />
          ))}
        </div>
      );
    }
    case "divider": {
      const props = section.props as BlockPropsMap["divider"];
      if (props.style === "ornament") {
        return (
          <p className="text-2xl opacity-50" aria-hidden>
            ❧
          </p>
        );
      }
      return <hr className="w-24 border-current/20" />;
    }
    case "spacer": {
      const props = section.props as BlockPropsMap["spacer"];
      return <div style={{ height: props.height }} />;
    }
    case "button": {
      const props = section.props as BlockPropsMap["button"];
      return (
        <ThemedButton theme={theme} href={props.href}>
          {props.label}
        </ThemedButton>
      );
    }
    case "countdown": {
      const props = section.props as BlockPropsMap["countdown"];
      return <Countdown target={event?.startAt} label={props.label} color={theme.primary} />;
    }
    case "event_details": {
      const props = section.props as BlockPropsMap["event_details"];
      return (
        <div className="w-full max-w-lg space-y-4">
          <h2 className="text-4xl" style={headingStyle}>
            {props.title || "The details"}
          </h2>
          <p>{props.dateLine}</p>
          <p>{props.timeLine}</p>
          <p>{props.locationLine || event?.venue}</p>
        </div>
      );
    }
    case "rsvp": {
      const props = section.props as BlockPropsMap["rsvp"];
      return (
        <div className="w-full max-w-lg">
          <h2 className="text-4xl" style={headingStyle}>
            {props.heading || "RSVP"}
          </h2>
          {props.body ? <p className="mt-3 mb-8 leading-7 opacity-80">{props.body}</p> : null}
          {rsvpSlot ?? (
            <p className="rounded-2xl border border-current/15 px-4 py-6 text-sm opacity-70">
              Guests will complete their RSVP here once this invitation is published.
            </p>
          )}
        </div>
      );
    }
    case "schedule": {
      const props = section.props as BlockPropsMap["schedule"];
      return (
        <div className="w-full max-w-lg space-y-6">
          <h2 className="text-4xl" style={headingStyle}>
            {props.heading || "Schedule"}
          </h2>
          <ul className="space-y-4 text-left">
            {props.items.map((item, index) => (
              <li key={`${item.time}-${index}`} className="grid grid-cols-[7rem_1fr] gap-4">
                <span className="text-sm tracking-wide uppercase opacity-70">{item.time}</span>
                <div>
                  <p className="font-medium">{item.title}</p>
                  {item.description ? <p className="text-sm opacity-70">{item.description}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      );
    }
    case "location": {
      const props = section.props as BlockPropsMap["location"];
      const address = props.address || event?.address || "";
      const maps = address
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
        : undefined;
      return (
        <div className="w-full max-w-lg space-y-4">
          <h2 className="text-4xl" style={headingStyle}>
            {props.heading || "Location"}
          </h2>
          <p className="text-lg">{props.venue || event?.venue}</p>
          <p className="opacity-80">{address}</p>
          {props.parking ? <p className="text-sm opacity-70">{props.parking}</p> : null}
          {props.notes ? <p className="text-sm opacity-70">{props.notes}</p> : null}
          {maps ? (
            <ThemedButton theme={theme} href={maps}>
              Get directions
            </ThemedButton>
          ) : null}
        </div>
      );
    }
    case "faq": {
      const props = section.props as BlockPropsMap["faq"];
      return (
        <div className="w-full max-w-2xl space-y-6 text-left">
          <h2 className="text-4xl text-center" style={headingStyle}>
            {props.heading || "FAQ"}
          </h2>
          {props.items.map((item, index) => (
            <div key={`${item.question}-${index}`}>
              <h3 className="font-medium">{item.question}</h3>
              <p className="mt-1 opacity-80">{item.answer}</p>
            </div>
          ))}
        </div>
      );
    }
    case "registry": {
      const props = section.props as BlockPropsMap["registry"];
      return (
        <div className="space-y-6">
          <h2 className="text-4xl" style={headingStyle}>
            {props.heading || "Registry"}
          </h2>
          <div className="flex flex-wrap justify-center gap-3">
            {props.items.map((item) => (
              <ThemedButton key={item.url} theme={theme} href={item.url}>
                {item.name}
              </ThemedButton>
            ))}
          </div>
        </div>
      );
    }
    case "dress_code": {
      const props = section.props as BlockPropsMap["dress_code"];
      return (
        <div className="max-w-lg space-y-3">
          <h2 className="text-4xl" style={headingStyle}>
            {props.heading || "Dress code"}
          </h2>
          <p className="leading-7 opacity-90">{props.text}</p>
        </div>
      );
    }
    case "accommodation": {
      const props = section.props as BlockPropsMap["accommodation"];
      return (
        <div className="w-full max-w-lg space-y-6 text-left">
          <h2 className="text-4xl text-center" style={headingStyle}>
            {props.heading || "Where to stay"}
          </h2>
          {props.items.map((item) => (
            <div key={item.name} className="rounded-2xl border border-current/10 p-4">
              <p className="font-medium">{item.name}</p>
              {item.address ? <p className="text-sm opacity-70">{item.address}</p> : null}
              {item.code ? <p className="text-sm">Group code: {item.code}</p> : null}
              {item.deadline ? <p className="text-sm">Book by {item.deadline}</p> : null}
              {item.url ? (
                <Link href={item.url} className="text-sm underline" target="_blank">
                  Book
                </Link>
              ) : null}
            </div>
          ))}
        </div>
      );
    }
    case "transportation": {
      const props = section.props as BlockPropsMap["transportation"];
      return (
        <div className="max-w-lg space-y-3">
          <h2 className="text-4xl" style={headingStyle}>
            {props.heading || "Getting there"}
          </h2>
          <p className="leading-7 opacity-90 whitespace-pre-wrap">{props.text}</p>
        </div>
      );
    }
    case "contact": {
      const props = section.props as BlockPropsMap["contact"];
      return (
        <div className="space-y-3">
          <h2 className="text-4xl" style={headingStyle}>
            {props.heading || "Contact"}
          </h2>
          {props.note ? <p className="opacity-80">{props.note}</p> : null}
          {props.email ? (
            <p>
              <a className="underline" href={`mailto:${props.email}`}>
                {props.email}
              </a>
            </p>
          ) : null}
          {props.phone ? (
            <p>
              <a className="underline" href={`tel:${props.phone}`}>
                {props.phone}
              </a>
            </p>
          ) : null}
        </div>
      );
    }
    case "hosts": {
      const props = section.props as BlockPropsMap["hosts"];
      return (
        <div className="w-full space-y-8">
          <h2 className="text-4xl" style={headingStyle}>
            {props.heading || "Hosts"}
          </h2>
          <div className="flex flex-wrap justify-center gap-8">
            {props.items.map((host) => (
              <div key={host.name} className="w-40">
                {host.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={host.imageUrl}
                    alt={host.name}
                    className="mx-auto mb-3 size-24 rounded-full object-cover"
                  />
                ) : (
                  <div
                    className="mx-auto mb-3 flex size-24 items-center justify-center rounded-full text-xl"
                    style={{ backgroundColor: `${theme.primary}22` }}
                  >
                    {host.name.slice(0, 1)}
                  </div>
                )}
                <p className="font-medium">{host.name}</p>
                {host.role ? <p className="text-sm opacity-70">{host.role}</p> : null}
              </div>
            ))}
          </div>
        </div>
      );
    }
    default:
      return null;
  }
}

export function InvitationRenderer({
  config,
  event,
  rsvpSlot,
  updates,
  branded = true,
  selectedId,
  onSelect,
  previewHidden = false,
}: RendererProps) {
  const { theme } = config;
  const visible = config.sections.filter((section) => previewHidden || !section.hidden);

  return (
    <div
      className="min-h-full"
      style={{
        backgroundColor: theme.background,
        color: theme.text,
        fontFamily: fontStack(theme.bodyFont),
      }}
      onClick={onSelect ? () => onSelect("") : undefined}
    >
      {updates?.length ? (
        <div className="mx-auto max-w-3xl px-6 pt-8">
          <div
            className="rounded-2xl px-5 py-4 text-sm"
            style={{ backgroundColor: `${theme.primary}14`, border: `1px solid ${theme.primary}33` }}
          >
            <p className="mb-2 text-xs tracking-[0.2em] uppercase">Latest update</p>
            <p className="font-medium">{updates[0].title}</p>
            <p className="opacity-80">{updates[0].message}</p>
          </div>
        </div>
      ) : null}

      {visible.map((section) =>
        section.type === "hero" ? (
          <div
            key={section.id}
            data-section-id={section.id}
            onClick={
              onSelect
                ? (event) => {
                    event.stopPropagation();
                    onSelect(section.id);
                  }
                : undefined
            }
            className={cn(selectedId === section.id && "ring-2 ring-offset-4")}
          >
            <HeroBlock props={section.props as BlockPropsMap["hero"]} theme={theme} />
          </div>
        ) : (
          <SectionShell
            key={section.id}
            section={section}
            theme={theme}
            selectedId={selectedId}
            onSelect={onSelect}
          >
            <BlockBody section={section} theme={theme} event={event} rsvpSlot={rsvpSlot} />
          </SectionShell>
        ),
      )}

      {branded ? (
        <footer className="px-6 py-10 text-center text-xs tracking-wide uppercase opacity-50">
          Created with{" "}
          <Link href="/" className="underline">
            Gatherly
          </Link>
        </footer>
      ) : null}
    </div>
  );
}
