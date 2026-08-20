import { nanoid } from "nanoid";

export const BLOCK_TYPES = [
  "hero",
  "heading",
  "text",
  "image",
  "gallery",
  "divider",
  "spacer",
  "button",
  "countdown",
  "event_details",
  "rsvp",
  "schedule",
  "location",
  "faq",
  "registry",
  "dress_code",
  "accommodation",
  "transportation",
  "contact",
  "hosts",
] as const;

export type BlockType = (typeof BLOCK_TYPES)[number];

export type Theme = {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  headingFont: string;
  bodyFont: string;
  buttonStyle: "solid" | "outline" | "pill";
  borderRadius: "none" | "sm" | "md" | "lg" | "full";
};

export type SectionStyle = {
  backgroundColor?: string;
  textColor?: string;
  padding?: string;
  alignment?: "left" | "center" | "right";
};

export type ScheduleItem = {
  time: string;
  title: string;
  description?: string;
};

export type FaqItem = { question: string; answer: string };
export type RegistryItem = { name: string; url: string };
export type HostItem = { name: string; role?: string; imageUrl?: string };
export type HotelItem = {
  name: string;
  address?: string;
  url?: string;
  code?: string;
  deadline?: string;
};

export type BlockPropsMap = {
  hero: {
    kicker?: string;
    title: string;
    subtitle?: string;
    dateLine?: string;
    imageUrl?: string;
    overlay?: number;
  };
  heading: { text: string; level: 1 | 2 | 3 };
  text: { text: string };
  image: { url: string; alt?: string; caption?: string };
  gallery: { urls: string[]; caption?: string };
  divider: { style: "line" | "ornament" };
  spacer: { height: number };
  button: { label: string; href: string };
  countdown: { label?: string };
  event_details: {
    title?: string;
    dateLine?: string;
    timeLine?: string;
    locationLine?: string;
  };
  rsvp: {
    heading?: string;
    body?: string;
  };
  schedule: { heading?: string; items: ScheduleItem[] };
  location: {
    heading?: string;
    venue?: string;
    address?: string;
    parking?: string;
    notes?: string;
  };
  faq: { heading?: string; items: FaqItem[] };
  registry: { heading?: string; items: RegistryItem[] };
  dress_code: { heading?: string; text: string };
  accommodation: { heading?: string; items: HotelItem[] };
  transportation: { heading?: string; text: string };
  contact: { heading?: string; email?: string; phone?: string; note?: string };
  hosts: { heading?: string; items: HostItem[] };
};

export type Section<T extends BlockType = BlockType> = {
  id: string;
  type: T;
  hidden: boolean;
  props: BlockPropsMap[T];
  style?: SectionStyle;
};

export type PageConfig = {
  theme: Theme;
  sections: Section[];
};

export const DEFAULT_THEME: Theme = {
  primary: "#3F5D4E",
  secondary: "#C4A574",
  accent: "#8B4D55",
  background: "#F7F3EE",
  text: "#1A1714",
  headingFont: "Cormorant Garamond",
  bodyFont: "Outfit",
  buttonStyle: "pill",
  borderRadius: "lg",
};

export const BLOCK_LABELS: Record<BlockType, string> = {
  hero: "Hero",
  heading: "Heading",
  text: "Text",
  image: "Image",
  gallery: "Gallery",
  divider: "Divider",
  spacer: "Spacer",
  button: "Button",
  countdown: "Countdown",
  event_details: "Event details",
  rsvp: "RSVP form",
  schedule: "Schedule",
  location: "Location",
  faq: "FAQ",
  registry: "Registry",
  dress_code: "Dress code",
  accommodation: "Accommodation",
  transportation: "Transportation",
  contact: "Contact",
  hosts: "Hosts",
};

export const DEFAULT_PROPS: { [K in BlockType]: BlockPropsMap[K] } = {
  hero: {
    kicker: "You're invited",
    title: "Together with their families",
    subtitle: "Please join us",
    dateLine: "Saturday, June 12, 2027",
    overlay: 0.35,
  },
  heading: { text: "A note from the hosts", level: 2 },
  text: {
    text: "We would be honored to celebrate with you. Add a personal message, travel notes, or anything guests should know.",
  },
  image: { url: "", alt: "Event photo" },
  gallery: { urls: [] },
  divider: { style: "ornament" },
  spacer: { height: 32 },
  button: { label: "View details", href: "#details" },
  countdown: { label: "Counting down" },
  event_details: {
    title: "The details",
    dateLine: "Saturday, June 12, 2027",
    timeLine: "4:00 PM – 10:00 PM",
    locationLine: "The venue",
  },
  rsvp: {
    heading: "Kindly reply",
    body: "Let us know if you can join. We can't wait to celebrate with you.",
  },
  schedule: {
    heading: "Schedule",
    items: [
      { time: "4:00 PM", title: "Ceremony" },
      { time: "5:00 PM", title: "Cocktail hour" },
      { time: "6:30 PM", title: "Reception" },
    ],
  },
  location: {
    heading: "Location",
    venue: "The venue",
    address: "123 Garden Lane, Charleston, SC",
    parking: "Valet and street parking available.",
  },
  faq: {
    heading: "Questions",
    items: [
      {
        question: "Is there a dress code?",
        answer: "Cocktail attire is suggested.",
      },
      {
        question: "Can I bring a plus-one?",
        answer: "Please check your invitation for guest details.",
      },
    ],
  },
  registry: {
    heading: "Registry",
    items: [{ name: "Zola", url: "https://www.zola.com" }],
  },
  dress_code: {
    heading: "Dress code",
    text: "Cocktail attire. Think garden-party elegant.",
  },
  accommodation: {
    heading: "Where to stay",
    items: [
      {
        name: "The Grand Hotel",
        address: "200 Main Street",
        url: "https://example.com",
        code: "GATHERLY",
      },
    ],
  },
  transportation: {
    heading: "Getting there",
    text: "A shuttle will run between the hotel and venue from 3:00 PM to midnight.",
  },
  contact: {
    heading: "Questions?",
    email: "hello@example.com",
    note: "Reach the hosts anytime.",
  },
  hosts: {
    heading: "Your hosts",
    items: [
      { name: "Alex Rivera", role: "Host" },
      { name: "Jordan Lee", role: "Host" },
    ],
  },
};

export function createSection<T extends BlockType>(
  type: T,
  props?: Partial<BlockPropsMap[T]>,
  id?: string,
): Section<T> {
  return {
    id: id ?? nanoid(10),
    type,
    hidden: false,
    props: { ...DEFAULT_PROPS[type], ...props } as BlockPropsMap[T],
  };
}

export function clonePageConfig(config: PageConfig): PageConfig {
  return {
    theme: { ...config.theme },
    sections: config.sections.map((section) => ({
      ...section,
      id: nanoid(10),
      props: structuredClone(section.props),
      style: section.style ? { ...section.style } : undefined,
    })),
  };
}

export function emptyPage(theme: Theme = DEFAULT_THEME): PageConfig {
  return { theme: { ...theme }, sections: [] };
}

export function radiusClass(theme: Theme) {
  switch (theme.borderRadius) {
    case "none":
      return "0px";
    case "sm":
      return "6px";
    case "md":
      return "12px";
    case "lg":
      return "20px";
    case "full":
      return "999px";
  }
}
